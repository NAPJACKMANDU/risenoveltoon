import { useRef, useState, type ChangeEvent } from "react";
import styled from "styled-components";
import { getProfileImageSrc } from "../utils/profile";

interface Box {
  url: string;
}

export interface CloudinaryUploadResponse {
  url?: string;
  secure_url?: string;
  public_id? :string;
}

interface UploadImageProps {
  onUploaded: (ProfilePhotoData :CloudinaryUploadResponse) => void;
}

const UploadImage = ({ onUploaded }: UploadImageProps) => {
  const [image, setImage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const imageUploader = async (file: File): Promise<CloudinaryUploadResponse> => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "napjackmangdu");
    const cloudName = import.meta.env.VITE_CLOUD_NAME;

    if (!cloudName) {
      throw new Error("VITE_CLOUD_NAME 환경 변수가 설정되지 않았습니다.");
    }

    const storedUser = localStorage.getItem("userInfo")
    const userInfo = storedUser ? JSON.parse(storedUser) : null;
    
    setImage(getProfileImageSrc(userInfo.profileUrl));

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
      method: "POST",
      body: data,
    });

    if (!res.ok) {
      throw new Error(`이미지 업로드에 실패했습니다. (${res.status})`);
    }

    const uploaded: CloudinaryUploadResponse = await res.json();
    const imageUrl = uploaded.secure_url ?? uploaded.url;

    if (!imageUrl) {
      throw new Error("업로드 응답에 이미지 주소가 없습니다.");
    }
    console.log(imageUrl);
    console.log("uploaded", uploaded)
    return uploaded ;
  };

  const inputRef = useRef<HTMLInputElement>(null);

  const imageUploadBtn = () => {
    inputRef.current?.click();
  };
  const fileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;

    setUploadError("");
    try {
      const photoUrl = await imageUploader(file)
      console.log("photoUrl", photoUrl)
      setImage(photoUrl.secure_url || '');
      onUploaded(photoUrl)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "이미지 업로드 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="profile-image-wrapper" 
    onClick={imageUploadBtn}>
      {image ? <Box className="profile-img" url={image}></Box> : <Box className="profile-img" url="/profile.png"></Box>}
      <input ref={inputRef} type="file" accept="image/*" onChange={fileChange} hidden />
      <button
        type="button"
        className="camera-icon-badge"
        aria-label="프로필 사진 선택"
      > 📷
      </button>
      {uploadError && <p role="alert">{uploadError}</p>}
    </div>
  );
};

const Box = styled.div<Box>`
  background-image: url(${(props) => props.url});
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
`;

export default UploadImage;