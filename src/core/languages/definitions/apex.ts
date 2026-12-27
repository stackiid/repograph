import type { Profile } from "../profile";
export const apexProfile: Profile = {
  id: "apex",
  name: "Apex",
  badge: "APX",
  extensions: [".apex", ".trigger"],
  notes:
    "Salesforce classes, triggers, constructors and static references. Runtime metadata, SOQL targets and generated records can be external.",
  claims: {
    ".cls":
      /^\s*(?:@(?:isTest|RestResource|AuraEnabled)\b|(?:(?:public|private|global|abstract|virtual|protected|(?:with|without|inherited)\s+sharing)\s+)*(?:class|interface|enum)\s+\w+(?:\s+(?:extends|implements)\b|\s*\{))/im,
  },
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    insensitive: true,
    keywords:
      "class interface virtual abstract trigger before after insert update delete on extends implements public private global protected static void new return sharing with without testmethod if else while for this true false where select from",
    scan({ code, define, link }) {
      for (const m of code.matchAll(/\b(class|trigger|interface|enum)\s+(\w+)/gi))
        define(
          m[2],
          m[1].toLowerCase() === "class" ? "class" : "type",
          m.index! + m[0].length - m[2].length,
        );
      for (const m of code.matchAll(
        /\b(?:private|public|protected|global|static|override|virtual)\s+(?:(?:static|override|virtual|testmethod)\s+)*[\w<>,.]+(?:\[\])?\s+(\w+)\s*\(/gi,
      ))
        define(m[1], "method", m.index! + m[0].lastIndexOf(m[1]));
      for (const m of code.matchAll(
        /\b(?:new|extends|implements|instanceof)\s+(\w+)|\b([A-Z]\w*)\s*\.\s*\w+/gi,
      ))
        link(m[1] || m[2], "implicit", m.index! + (m[1] ? m[0].lastIndexOf(m[1]) : 0));
    },
  }),
};
