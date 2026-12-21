// Pure geometry shared by the product, diagram exports and the icon generator.
export const brandMark = {
  paper: "#c43c0b",
  ink: "#fff0b4",
  points: [
    [12, 5, 3.1],
    [6.1, 8.5, 2.1],
    [17.9, 8.5, 2.1],
    [12, 12, 2.15],
    [5.8, 15.5, 3.1],
    [18.2, 15.5, 3.1],
    [12, 19.4, 2.2],
  ],
  stroke: 1.3,
  links: "M12 5V12L5.8 15.5M17.9 8.5L15.1 10.2M12 19.4V15.4",
} as const;

export const tabMark = {
  ...brandMark,
  points: [
    [8, 3, 2.1],
    [3.6, 5.5, 1.5],
    [12.4, 5.5, 1.5],
    [8, 8, 1.65],
    [3.6, 10.8, 2.15],
    [12.4, 10.8, 2.15],
    [8, 13.6, 1.5],
  ],
  stroke: 1.15,
  links: "M8 3V8L3.6 10.8M12.4 5.5L10.3 6.7M8 13.6V10.9",
} as const;
