// DropdownMenu.tsx
import React from "react";
import { createPortal } from "react-dom";

interface Props {
  children: React.ReactNode;
}

const DropdownMenu: React.FC<Props> = ({ children }) => {
  return createPortal(
    <div className="fixed inset-0 z-50">{children}</div>,
    document.body
  );
};

export default DropdownMenu;
