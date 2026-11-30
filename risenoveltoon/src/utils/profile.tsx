import { proFilePhotoUrl } from "../common/commonData";

export const getProfileImageSrc = (profileUrl?: string) => {
    return profileUrl
        ? profileUrl.startsWith('http')
            ? profileUrl
            : `${proFilePhotoUrl}/${profileUrl}`
        : '/profile.png';
};
