import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "../components/firebase";
import "../styling/Profile.css";

const Profile = () => {
  const { user, updateProfile, updateEmail, reauthenticate, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    photoURL: ""
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [imageSrc, setImageSrc] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const prevPhotoURLRef = useRef("");
  const previousImageStoragePathRef = useRef(""); // Store previous image storage path

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || "",
        email: user.email || "",
        photoURL: user.photoURL || ""
      });

      prevPhotoURLRef.current = user.photoURL || "";
    }
  }, [user]);

  useEffect(() => {
    if (formData.photoURL && formData.photoURL !== prevPhotoURLRef.current) {
      prevPhotoURLRef.current = formData.photoURL;

      setImageLoading(true);

      const img = new Image();
      img.src = formData.photoURL;

      img.onload = () => {
        setImageSrc(formData.photoURL);
        setImageLoading(false);
      };

      img.onerror = () => {
        console.error("Failed to load image");
        setImageSrc("");
        setImageLoading(false);
      };
    } else if (!formData.photoURL) {
      setImageSrc("");
    }
  }, [formData.photoURL]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Please select an image file." });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Image size must be less than 5MB." });
      return;
    }

    setImageUploading(true);
    setMessage({ type: "", text: "" });

    try {
      const fileExtension = file.name.split(".").pop();
      const fileName = `profile-${user.uid}-${Date.now()}.${fileExtension}`;
      const storagePath = `profile-images/${user.uid}/${fileName}`;

      const storageRef = ref(storage, storagePath);
      const metadata = {
        contentType: file.type,
        customMetadata: {
          uploadedBy: user.uid,
          uploadedAt: new Date().toISOString()
        }
      };

      const snapshot = await uploadBytes(storageRef, file, metadata);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Delete previous image if it exists
      if (previousImageStoragePathRef.current) {
        const prevImageRef = ref(storage, previousImageStoragePathRef.current);

        deleteObject(prevImageRef)
          .then(() => console.log("Previous profile image deleted successfully."))
          .catch((err) =>
            console.warn("Failed to delete previous image:", err)
          );
      }

      // Store new image's storage path for future deletions
      previousImageStoragePathRef.current = storagePath;

      setFormData((prev) => ({
        ...prev,
        photoURL: downloadURL
      }));

      setMessage({ type: "success", text: "Image uploaded successfully!" });
    } catch (error) {
      console.error("Image upload error:", error);
      const errorMsg =
        error.code === "storage/unauthorized"
          ? "Permission denied. Check Firebase Storage rules."
          : error.code === "storage/canceled"
          ? "Upload was canceled."
          : "Failed to upload image. Please try again.";

      setMessage({ type: "error", text: errorMsg });
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      if (formData.email !== user.email) {
        if (!currentPassword) {
          setMessage({ type: "error", text: "Current password is required to change email." });
          setIsLoading(false);
          return;
        }

        if (reauthenticate) await reauthenticate(currentPassword);
        if (updateEmail) await updateEmail(formData.email, currentPassword);
      }

      if (updateProfile) {
        const updatedUser = await updateProfile({
          displayName: formData.displayName,
          photoURL: formData.photoURL
        });

        if (setUser && updatedUser) {
          setUser(updatedUser);
        }
      }

      setMessage({ type: "success", text: "Profile updated successfully!" });
      setIsEditing(false);
      setCurrentPassword("");
    } catch (error) {
      console.error("Profile update error:", error);
      setMessage({ type: "error", text: error.message || "Failed to update profile." });
    }

    setIsLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      displayName: user.displayName || "",
      email: user.email || "",
      photoURL: user.photoURL || ""
    });
    setCurrentPassword("");
    setMessage({ type: "", text: "" });
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="profile-container">
        <div className="profile-card" style={{ textAlign: "center", padding: "40px 24px" }}>
          <h2 className="profile-title" style={{ marginBottom: 12 }}>Profile Details</h2>
          <p style={{ color: "#9ca3af", marginBottom: 20 }}>Please sign in to view and manage your profile.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  const isFirebaseUser = user && user.uid && user.email;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <h2 className="profile-title">Profile Details</h2>
          {!isEditing && (
            <button
              className="edit-btn"
              onClick={() => setIsEditing(true)}
              disabled={!isFirebaseUser}
              title={!isFirebaseUser ? "Profile editing requires Firebase authentication" : ""}
            >
              Edit Profile
            </button>
          )}
        </div>

        {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

        {!isFirebaseUser && (
          <div className="message info">
            Note: Image upload requires Firebase authentication. Using localStorage-based auth.
          </div>
        )}

          <div className="avatar-section">
  {imageLoading ? (
    <div className="image-placeholder">Loading image...</div>
  ) : imageSrc ? (
    <img
      src={imageSrc}
      alt="Profile"
      className="profile-avatar"
      onError={() => setImageSrc("")}
    />
  ) : null}

  {isEditing && isFirebaseUser && (
    <div className="avatar-edit">
      <label
        htmlFor="image-upload"
        className={`upload-btn ${imageUploading ? "uploading" : ""}`}
      >
        {imageUploading ? "Uploading..." : "Upload Image"}
      </label>
      <input
        id="image-upload"
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        disabled={imageUploading || !isFirebaseUser}
        style={{ display: "none" }}
      />
      <small>Supported formats: JPG, PNG, GIF (Max 5MB)</small>
    </div>
  )}

  {isEditing && !isFirebaseUser && (
    <div className="avatar-edit">
      <p className="upload-disabled">
        Image upload requires Firebase authentication.
      </p>
    </div>
  )}
</div>


        <div className="profile-details">
          <div className="detail-row">
            <label>Name:</label>
            {isEditing ? (
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                disabled={isLoading || imageUploading}
              />
            ) : (
              <span>{user.displayName || "Not provided"}</span>
            )}
          </div>

          <div className="detail-row">
            <label>Email:</label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isLoading || imageUploading || !isFirebaseUser}
                title={!isFirebaseUser ? "Email changes require Firebase auth" : ""}
              />
            ) : (
              <span>{user.email}</span>
            )}
          </div>

          <div className="detail-row">
            <label>User ID:</label>
            <span className="user-id">{user.uid}</span>
          </div>

          {isEditing && formData.email !== user.email && isFirebaseUser && (
            <div className="detail-row">
              <label>Current Password:</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Required for email change"
                disabled={isLoading || imageUploading}
              />
            </div>
          )}
        </div>

        {isEditing && (
          <div className="action-buttons">
            <button
              className="save-btn"
              onClick={handleSave}
              disabled={isLoading || imageUploading}
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </button>
            <button
              className="cancel-btn"
              onClick={handleCancel}
              disabled={isLoading || imageUploading}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
