const paths = {
  arrow: "M5 19 19 5M6 5h13v13",
  down: "M12 2v20m-8-8 8 8 8-8",
  layers: "m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5",
  source: "M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0",
  audit: "M12 2 3 6v6c0 5 5 9 9 10 4-1 9-5 9-10V6zM8.5 12l2.3 2.3 5-5",
  vault: "M6 10V7a6 6 0 0 1 12 0v3M4 12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  toggle: "M5 12h14M12 5v14",
  copy: "M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z",
  done: "m4 12 5 5L20 6",
  expand: "M13 3h8v8M21 3l-7 7M3 13v8h8M3 21l7-7",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"
      stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
