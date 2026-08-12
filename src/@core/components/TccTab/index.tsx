import React from "react";

interface TccTabProps {
  bgColor?: string;
  color?: string;
  count?: number;
  name: string;
  selectedTab: string;
  onSelect: (tabName: string) => void;
  onClick?: () => void;
}

const TccTab: React.FC<TccTabProps> = ({ onClick, bgColor = "transparent", color = "black", count, name, selectedTab, onSelect }) => {
  const isSelected = selectedTab === name || selectedTab === "" && name === "All";

  return (
    <button
      style={{
        backgroundColor: isSelected ? "#072957" : "transparent",
        color: isSelected ? "white" : color,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        justifyContent: 'center',
        width: '150px',
        height: '38px',
        border: "none",
        fontFamily: 'Montserrat',
        cursor: "pointer",
        fontSize: "14px",
        borderRadius: "6px",
        fontWeight: "500",
        whiteSpace: 'nowrap',
        transition: "background-color 0.6s ease, color 0.3s ease",

      }}
      onClick={() => {
        onSelect(name);

        if (onClick) {
          onClick();
        }
      }}
    >
      {name}
      {count !== undefined && (
        <span
          style={{
            backgroundColor: isSelected ? "white" : "#D9D9D9",
            color: "black",
            borderRadius: "5px",
            padding: "2px 8px",
            fontSize: "14px",
            fontWeight: "500",

            minWidth: "22px",
            height: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background-color 0.6s ease, color 0.3s ease",

          }}
        >
          {count}
        </span>
      )}
    </button>
  );
};

export default TccTab;
