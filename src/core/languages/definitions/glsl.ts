import { scanShader } from "../shader";
import type { Profile } from "../profile";
export const glslProfile: Profile = {
  id: "glsl",
  name: "GLSL",
  badge: "GLS",
  extensions: [
    ".glsl",
    ".vert",
    ".frag",
    ".geom",
    ".comp",
    ".tesc",
    ".tese",
    ".rgen",
    ".rmiss",
    ".rchit",
  ],
  notes:
    "Shader functions, uniforms, structures and literal includes. Includes depend on toolchain support. Macros and conditional compilation can change results.",
  claims: {
    ".vsh":
      /^\s*(?:#version\s+\d+|gl_Position\s*=|(?:attribute|uniform|varying)\s+(?:vec[234]|mat[234])\s+)/m,
  },
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: '"',
    keywords:
      "version extension include define layout uniform varying attribute in out inout highp mediump lowp vec2 vec3 vec4 mat3 mat4 sampler2D struct void int float bool return if else for const precision",
    scan: scanShader,
  }),
};
