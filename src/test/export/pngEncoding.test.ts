import { inflateSync } from "node:zlib";
import { it, expect } from "vitest";
import { crc32 } from "../../core/binary/crc32";
import { encodePng, rowCount, scanlines } from "../../core/export/png/encode";
const date = "2026-12-13T10:16:17Z";
it("matches the CRC32 check vector and rejects incomplete raster data", () => {
  expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  expect(() => scanlines(new Uint8ClampedArray(3), 1, 1)).toThrow(/Incomplete/);
  expect(rowCount(16384) * 16384).toBe(1048576);
});
it("encodes verified PNG chunks and preserves RGBA including translucent and wrapped differences", async () => {
  const pixels = new Uint8ClampedArray([
    1, 2, 255, 0, 33, 254, 0, 128, 0, 255, 0, 255, 100, 80, 44, 22,
  ]);
  const blob = await encodePng(
    { width: 2, height: 2 },
    date,
    () => pixels,
    new AbortController().signal,
    () => {},
  );
  expect(blob.type).toBe("image/png");
  const bytes = Buffer.from(await blob.arrayBuffer());
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  const streams: Buffer[] = [];
  for (let offset = 8; offset < bytes.length; ) {
    const length = bytes.readUInt32BE(offset),
      end = offset + 8 + length;
    expect(crc32(bytes.subarray(offset + 4, end))).toBe(bytes.readUInt32BE(end));
    if (bytes.toString("ascii", offset + 4, offset + 8) === "IDAT")
      streams.push(bytes.subarray(offset + 8, end));
    offset = end + 4;
  }
  const raw = inflateSync(Buffer.concat(streams));
  expect(raw[0]).toBe(0);
  expect(raw[9]).toBe(2);
  for (let i = 0; i < 8; i++) {
    expect(raw[1 + i]).toBe(pixels[i]);
    expect((raw[10 + i] + raw[1 + i]) % 256).toBe(pixels[8 + i]);
  }
});
it("processes the last short strip and reports actual progress", async () => {
  const seen: number[] = [],
    progress: number[] = [];
  await encodePng(
    { width: 2, height: 1025 },
    date,
    (y, h) => {
      seen.push(y, h);
      return new Uint8ClampedArray(h * 8);
    },
    new AbortController().signal,
    (p) => progress.push(p),
  );
  expect(seen).toEqual([0, 512, 512, 512, 1024, 1]);
  expect(progress).toEqual([49, 99, 100]);
});
it("propagates rendering errors and cancels without encoding subsequent strips", async () => {
  const controller = new AbortController(),
    size = { width: 1, height: 1024 };
  await expect(
    encodePng(
      size,
      date,
      () => {
        throw new Error("canvas failed");
      },
      controller.signal,
      () => {},
    ),
  ).rejects.toThrow("canvas failed");
  let strips = 0;
  const paint = () => {
    strips++;
    return new Uint8ClampedArray(2048);
  };
  await expect(
    encodePng(size, date, paint, controller.signal, () => controller.abort()),
  ).rejects.toMatchObject({ name: "AbortError" });
  await expect(encodePng(size, date, paint, controller.signal, () => {})).rejects.toMatchObject({
    name: "AbortError",
  });
  expect(strips).toBe(1);
});
