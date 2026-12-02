import { useEffect, useRef, useState, type ChangeEvent } from "react";
import styled from "styled-components";

interface Box {
  url: string;
}

export interface CloudinaryUploadResponse {
  url?: string;
  secure_url?: string;
  public_id? :string;
}

interface UploadImageProps {
  initProfileUrl : string;
  onUploaded: (ProfilePhotoData :CloudinaryUploadResponse) => void;
}

const UploadImage = ({ initProfileUrl = "", onUploaded }: UploadImageProps) => {
  const [image, setImage] = useState(initProfileUrl);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    setImage(initProfileUrl);
  }, [initProfileUrl]);

  const imageUploader = async (file: File): Promise<CloudinaryUploadResponse> => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "napjackmangdu");
    const cloudName = import.meta.env.VITE_CLOUD_NAME;

    if (!cloudName) {
      throw new Error("VITE_CLOUD_NAME 환경 변수가 설정되지 않았습니다.");
    }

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
      setImage(photoUrl.secure_url ?? photoUrl.url ?? '');
      onUploaded(photoUrl)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "이미지 업로드 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="profile-image-wrapper" 
    onClick={imageUploadBtn}>
      {image? <Box className="profile-img" url={image}></Box> : <Box className="profile-img" url="/profile.png"></Box>}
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