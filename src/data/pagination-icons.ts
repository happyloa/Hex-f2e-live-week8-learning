const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;

export const icons = {
  first: icon("M17.59 18 19 16.59 14.42 12 19 7.41 17.59 6l-6 6zM11 18l1.410-1.410L7.830 12l4.580-4.590L11 6l-6 6z"),
  previous: icon("M15.410 7.410 14 6l-6 6 6 6 1.410-1.410L10.830 12z"),
  next: icon("M10 6 8.590 7.410 13.170 12l-4.580 4.590L10 18l6-6z"),
  last: icon("M6.410 6 5 7.410 9.580 12 5 16.590 6.410 18l6-6zM13 6l-1.410 1.410L16.170 12l-4.580 4.590L13 18l6-6z"),
};
