import * as React from "react";

const NewDeleteIcon = ({
  width = 18,
  height = 18,
  stroke = "#B00101",
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 22 23"
    fill="none"
    {...props}
  >
    <path
      d="M3.66699 6.91671H18.3337"
      stroke={stroke}
      strokeWidth={1.01}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.16634 10.5834V16.0834"
      stroke={stroke}
      strokeWidth={1.01}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.8333 10.5834V16.0834"
      stroke={stroke}
      strokeWidth={1.01}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.58301 6.91663L5.49967 17.9166C5.49967 18.9291 6.32049 19.75 7.33301 19.75H14.6663C15.6789 19.75 16.4997 18.9291 16.4997 17.9166L17.4163 6.91663"
      stroke={stroke}
      strokeWidth={1.01}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.25 6.91667V4.16667C8.25 3.66041 8.66041 3.25 9.16667 3.25H12.8333C13.3396 3.25 13.75 3.66041 13.75 4.16667V6.91667"
      stroke={stroke}
      strokeWidth={1.01}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default NewDeleteIcon;
