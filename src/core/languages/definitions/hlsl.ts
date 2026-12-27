import { scanShader } from "../shader";
import type { Profile } from "../profile";
export const hlslProfile: Profile = {
  id: "hlsl",
  name: "HLSL",
  badge: "HLS",
  extensions: [".hlsl", ".hlsli", ".fx", ".fxh"],
  notes:
    "Shader functions, structures, constant buffers and literal includes. Compiler search directories and macro expansion may change resolution.",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: '"',
    keywords:
      "include define cbuffer tbuffer register static const float float2 float3 float4 int half void struct Texture2D SamplerState return if else for in out inout uniform precise SV_Target SV_Position",
    scan: scanShader,
  }),
};
