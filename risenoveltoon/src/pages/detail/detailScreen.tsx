import "../../css/componentsCss.css";
import "../../css/detailScreenCss.css";

import { ToonMainBottom } from "../../common/webToonMainCom";
import { BackButton } from "../../hooks/functionComHook";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchEpisodesApi, novelToonEpisodesDataApi, setLoveStateApi } from "../../api/toonNovelApi";
import type { Episode } from "../../interface/types/novelToon";
import CommentSection from "../commentPage";

export default function Detail() {
    const navigate = useNavigate();
    const tags = ['쇼타로', '이찬영', '말강즈', '맏막즈', '타로앤톤'];
    const [isCommentOpen, setIsCommentOpen] = useState<boolean>(false);

    const [isLoveOn, setIsLoveOn] = useState<boolean>(false);
    const [likeCount, setLikeCount] = useState<number>(0);
    const [commentCount, setCommentCount] = useState<number>(0);
    const [novelToonEpisodesData, setUseNovelToonEpisodesData] = useState<Episode[] | null>(null);

    const { state } = useLocation();
    useEffect(() => {
        const contentId = state?.contentId;
        if (contentId == null) return;

        let isCurrent = true;
        setLikeCount(Number(state?.likeCount ?? 0));
        setCommentCount(Number(state?.commentCount ?? 0));

        async function loadEpisodes() {
            try {
                const response = await novelToonEpisodesDataApi(contentId);
                if (isCurrent) {
                    setUseNovelToonEpisodesData(response.data.data);
                }
            } catch (error: any) {
                console.error("에피소드 목록을 불러오지 못했습니다.", error);
            }
        }

        async function loadLoveState() {
            try {
                const response = await fetchEpisodesApi(contentId);
                if (isCurrent) {
                    setIsLoveOn(response.data);
                }
            } catch (error: any) {
                console.error("찜 상태를 불러오지 못했습니다.", error);
            }
        }

        void loadEpisodes();
        void loadLoveState();

        return () => {
            isCurrent = false;
        };
    }, [state?.contentId]);


    // 찜 관련 로직
    const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const newLoveState = !isLoveOn;
        setIsLoveOn(newLoveState);
        setLikeCount((current) => Math.max(0, current + (newLoveState ? 1 : -1)));
        await updateLoveState(newLoveState);
    };

    const updateLoveState = async (newLoveState : boolean) => {
        try {
            await setLoveStateApi({loveOn : newLoveState, contentId: state?.contentId });
            const updatedData = await fetchEpisodesApi(state?.contentId);
            setIsLoveOn(Boolean(updatedData.data));
        } catch (error: any) {
            console.error(error);
            setIsLoveOn(!newLoveState);
            setLikeCount((current) => Math.max(0, current + (newLoveState ? -1 : 1)));
        }
    };

    return (
        <div className="mobile-container">
            {/* 📱 상단 헤더 고정 */}
            <div className="header-fixed transparent-header">
                <BackButton backtype="" />
            </div>

            {/* 📜 상세페이지 본문 스크롤 영역 */}
            <div className="scroll-content">
                {/* 메인 상단 배너 이미지 */}
                <div className="top-banner-area">
                    <div 
                        className="banner-cover-img" 
                        style={state?.img ? state.img : { backgroundColor: '#ffd5a4' }}
                    />
                </div>

                {/* 작품정보 세부 영역 */}
                <div className="info-section">
                    <h1 className="title-text">{state?.title || "제목 없음"}</h1>

                    <div className="author-text">{state?.author || "작가명"}</div>

                    <div className="stats-and-like-row">
                        <div className="stats-group">
                            <span className="stat-item">👁️{state?.views.toLocaleString() || "0"}</span>
                            <span className="stat-item" onClick={() => setIsCommentOpen(true)}  >💬{commentCount} &gt;</span>
                        </div>
                        <button 
                            onClick={handleClick} 
                            className={`like-btn ${isLoveOn ? "active" : ""}`}
                        >
                            <span className="heart-icon">{isLoveOn ? "❤️" : "🤍"}</span>
                            <span className="like-count">{likeCount}</span>
                        </button>
                    </div>

                    {/* 태그 리스트 */}
                    <div className="detail-tag-container">
                        <span className="tag-chip active-tag">전체보기</span>
                        {tags.map((t, i) => (
                            <span key={i} className="tag-chip">#{t}</span>
                        ))}
                    </div>
                </div>

                {/* 분홍색 메인 보기 버튼 */}
                <div className="action-button-wrapper">
                    <button className="primary-action-btn" onClick={() => navigate("/webToonDetail")}>
                        1화 보기
                    </button>
                </div>

                {/* 에피소드 리스트 */}
                <div className="episode-list">
                    {novelToonEpisodesData?.map((item, idx) => (
                        <div onClick={() => navigate("/webToonDetail")} className="episode-item " key={idx}>
                            <div className="episode-left">
                                <div className="episode-thumb" />
                                <div className="episode-meta">
                                    <span className="ep-title">{item.subTitle}</span>
                                    <span className="ep-date">{item.created_at}</span>
                                </div>
                            </div>
                            <button 
                                className="price-tag-btn" 
                                style={{ 
                                    borderColor: item.price === 0 ? '#ffaf54' : '#e2e2e2', 
                                    color: item.price === 0 ? '#ffaf54' : '#333' 
                                }}
                            >
                                {item.price === 0 ? '무료' : item.price + ' 원'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            {/* 🧭 하단 탭 바 고정 */}
            <ToonMainBottom />
        
            <CommentSection
                isOpen = {isCommentOpen}
                onClose={() => setIsCommentOpen(false)}
                contentId={state?.contentId}
                onCommentCountChange={setCommentCount}/>
        </div>
        
    );
}