import React from "react";

const UserAvatar = ({ user }) => {
  if (!user) return null;

  // If user has a photo, show it
  if (user.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt={user.displayName || user.email}
        className="rounded-circle"
        style={{ width: "40px", height: "40px", objectFit: "cover" }}
      />
    );
  }

  // Otherwise show first letter of email
  const initial = user.email ? user.email[0].toUpperCase() : "?";

  return (
    <div
      className="d-flex align-items-center justify-content-center rounded-circle bg-primary text-white"
      style={{ width: "40px", height: "40px", fontWeight: "bold" }}
    >
      {initial}
    </div>
  );
};

export default UserAvatar;
