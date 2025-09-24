import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
// 1. 설정된 axios 인스턴스를 import 합니다.
// (제공해주신 axios.js 파일의 상대 경로에 맞게 수정해주세요.)
import axios from '../api/axios';

// 컴포넌트의 모든 스타일을 인라인으로 관리하기 위한 객체
const styles = {
  popoverContainer: {
    position: 'absolute',
    zIndex: 1500,
    fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`,
  },
  popoverContent: {
    position: 'relative',
    backgroundColor: 'white',
    border: '1px solid #E2E8F0',
    borderRadius: '0.375rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    padding: '0.75rem',
    minWidth: '150px',
    textAlign: 'center',
  },
  popoverArrow: {
    content: '""',
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    borderWidth: '8px',
    borderStyle: 'solid',
    borderColor: 'transparent transparent white transparent',
  },
  popoverArrowBorder: {
    content: '""',
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    borderWidth: '9px',
    borderStyle: 'solid',
    borderColor: 'transparent transparent #E2E8F0 transparent',
  },
  button: {
    backgroundColor: '#3182CE',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    padding: '0.5rem 0.75rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    outline: 'none',
  },
  spinner: {
    display: 'inline-block',
    width: '20px',
    height: '20px',
    border: '3px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '50%',
    borderTopColor: '#3182CE',
    animation: 'spin 1s ease-in-out infinite',
  },
  translatedText: {
    fontSize: '0.875rem',
    color: '#2D3748',
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
    fontSize: '0.875rem',
    color: '#9B2C2C',
    backgroundColor: '#FED7D7',
    borderRadius: '0.25rem',
  },
  errorIcon: {
    marginRight: '0.5rem',
  },
};

// 스피너 애니메이션을 위한 keyframes를 동적으로 추가
const animationStyle = `
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const SelectToTranslate = ({ children }) => {
  const [selectedText, setSelectedText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [showPopover, setShowPopover] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = animationStyle;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setShowPopover(false);
        setTranslatedText('');
        setError(null);
        setIsLoading(false);
      }
    };
    if (showPopover) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showPopover]);

  const handleMouseUp = () => {
    if (showPopover) return;
    const text = window.getSelection().toString().trim();
    if (text) {
      const range = window.getSelection().getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY + 10,
        left: rect.left + window.scrollX + rect.width / 2,
      });
      setSelectedText(text);
      setShowPopover(true);
    }
  };

  // ==================================================================
  // ✨ 여기가 수정된 부분입니다 ✨
  // ==================================================================
  const handleTranslate = async () => {
    if (!selectedText) return;

    setIsLoading(true);
    setError(null);
    setTranslatedText('');

    try {
      // Spring 백엔드의 /api/translate 엔드포인트로 요청을 보냅니다.
      // const response = await axios.post('/translate', {
      //   text: selectedText, // Spring DTO 형식에 맞게 'text' 필드로 전송
      // });
      const response = await fetch('http://localhost:8080/api/translate', {
        method: 'POST',
        headers: {
          // 보내는 데이터가 JSON 형식임을 명시
          'Content-Type': 'application/json',
        },
        // JavaScript 객체를 JSON 문자열로 변환하여 body에 담아 전송
        body: JSON.stringify({
          text: selectedText,
        }),
      });

      // 응답이 성공적이지 않은 경우 (e.g., 4xx, 5xx 에러)
      if (!response.ok) {
        // 서버에서 보낸 에러 메시지를 파싱 시도
        const errorData = await response.json().catch(() => ({ message: '서버 응답 오류' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // 응답 본문을 JSON으로 파싱
      const data = await response.json();

      // 백엔드 응답(TranslateResponseDto)에서 번역된 텍스트를 추출합니다.
      // const translation = response.data?.translatedText;
      const translation = data?.translatedText;
      if (translation) {
        setTranslatedText(translation.trim());
      } else {
        console.error("Unexpected API response structure:", response.data);
        throw new Error('API 응답 형식이 올바르지 않습니다.');
      }

    } catch (err) {
      console.error('Translation error:', err);
      // axios 에러 객체에서 더 구체적인 에러 메시지를 가져올 수 있습니다.
      const errorMessage = err.response?.data?.message || '번역 중 오류가 발생했습니다.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const PopoverComponent = (
    <div
      ref={popoverRef}
      style={{
        ...styles.popoverContainer,
        top: `${position.top}px`,
        left: `${position.left}px`,
        transform: 'translateX(-50%)',
      }}
    >
      <div style={styles.popoverArrowBorder}></div>
      <div style={styles.popoverArrow}></div>
      <div style={styles.popoverContent}>
        {isLoading ? (
          <div style={styles.spinner}></div>
        ) : translatedText ? (
          <span style={styles.translatedText}>{translatedText}</span>
        ) : error ? (
          <div style={styles.errorAlert}>
            <span style={styles.errorIcon}>⚠️</span>
            {error}
          </div>
        ) : (
          <button style={styles.button} onClick={handleTranslate}>
            한국어로 번역하기
          </button>
        )}
      </div>
    </div>
  );

  return (
    <span onMouseUp={handleMouseUp}>
      {children}
      {showPopover && ReactDOM.createPortal(PopoverComponent, document.body)}
    </span>
  );
};

export default SelectToTranslate;