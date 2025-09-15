import React, { useState, useRef, useEffect } from 'react';
import { Box, Text, VStack, HStack, IconButton } from '@chakra-ui/react';

const Dropdown = ({
  // 기본 props
  options = [],
  value = [],
  onChange,
  placeholder = '선택해주세요',

  // 다중 선택 여부
  multiple = false,

  // 라벨 및 헤더
  label,
  headerText,
  selectedCountText,

  // 스타일링
  width = '100%',
  maxHeight = '200px',
  borderRadius = 'lg',
  bg = 'white',
  borderColor = 'neutral.blueGray',

  // 비활성화
  isDisabled = false,

  // 커스텀 렌더링
  renderOption,

  // 기타
  ...rest
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  // 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 검색 필터링
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // 선택된 값들
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];
  const selectedOptions = options.filter((option) => selectedValues.includes(option.value));

  // 옵션 토글
  const toggleOption = (optionValue) => {
    if (isDisabled) return;

    if (multiple) {
      const newValue = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];
      onChange?.(newValue);
    } else {
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  // 모든 선택 해제
  const clearAll = () => {
    if (isDisabled) return;
    onChange?.(multiple ? [] : null);
  };

  // 개별 선택 해제
  const removeOption = (optionValue) => {
    if (isDisabled) return;
    if (multiple) {
      const newValue = selectedValues.filter((v) => v !== optionValue);
      onChange?.(newValue);
    } else {
      onChange?.(null);
    }
  };

  // 드롭다운 열기/닫기
  const toggleDropdown = () => {
    if (isDisabled) return;
    setIsOpen(!isOpen);
    if (!isOpen) {
      setTimeout(() => searchRef.current?.focus(), 100);
    } else {
      setSearchTerm('');
    }
  };

  // 헤더 텍스트 생성
  const getHeaderText = () => {
    if (headerText) return headerText;
    if (multiple && selectedCountText) {
      return `${selectedCountText} (${selectedValues.length}개 선택됨)`;
    }
    return label || placeholder;
  };

  // 선택된 항목 렌더링
  const renderSelectedItems = () => {
    if (selectedOptions.length === 0) {
      return (
        <Text color="font.purpleGray" fontSize="sm">
          {placeholder}
        </Text>
      );
    }

    if (multiple) {
      return (
        <HStack spacing={2} flexWrap="wrap" align="flex-start">
          {selectedOptions.map((option) => (
            <Box
              key={option.value}
              bg="font.offWhite"
              px={2}
              py={1}
              borderRadius="full"
              fontSize="xs"
              display="flex"
              alignItems="center"
              gap={1}
            >
              <Text>{option.label}</Text>
              <IconButton
                size="xs"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  removeOption(option.value);
                }}
                aria-label="제거"
              >
                ×
              </IconButton>
            </Box>
          ))}
        </HStack>
      );
    } else {
      return (
        <Text fontSize="sm" color="font.darkNavy">
          {selectedOptions[0]?.label}
        </Text>
      );
    }
  };

  return (
    <Box width={width} position="relative" ref={dropdownRef} {...rest}>
      {/* 라벨 */}
      {label && !headerText && (
        <Text fontSize="sm" fontWeight="medium" mb={2} color="font.darkNavy">
          {label}
        </Text>
      )}

      {/* 드롭다운 헤더 */}
      <Box
        bg={bg}
        border="1px solid"
        borderColor={isOpen ? 'primary.9' : borderColor}
        borderRadius={borderRadius}
        p={3}
        cursor={isDisabled ? 'not-allowed' : 'pointer'}
        onClick={toggleDropdown}
        opacity={isDisabled ? 0.6 : 1}
        transition="all 0.2s ease-in-out"
        _hover={!isDisabled ? { borderColor: 'primary.9' } : {}}
      >
        <HStack justify="space-between" align="center">
          <Box flex={1} minWidth={0}>
            {headerText ? (
              <VStack spacing={1} align="flex-start">
                <Text fontSize="sm" fontWeight="medium" color="font.darkNavy">
                  {getHeaderText()}
                </Text>
                {selectedOptions.length > 0 && <Box width="100%">{renderSelectedItems()}</Box>}
              </VStack>
            ) : (
              renderSelectedItems()
            )}
          </Box>

          <HStack spacing={2}>
            {/* 선택 해제 버튼 */}
            {selectedOptions.length > 0 && (
              <IconButton
                size="xs"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  clearAll();
                }}
                aria-label="모두 해제"
              >
                ↻
              </IconButton>
            )}

            {/* 화살표 아이콘 */}
            <Box
              transform={isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}
              transition="transform 0.2s ease-in-out"
              fontSize="sm"
              color="font.purpleGray"
            >
              ▲
            </Box>
          </HStack>
        </HStack>
      </Box>

      {/* 드롭다운 메뉴 */}
      {isOpen && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          bg={bg}
          border="1px solid"
          borderColor="neutral.blueGray"
          borderRadius={borderRadius}
          shadow="0 4px 12px rgba(0, 0, 0, 0.1)"
          zIndex={1000}
          mt={1}
          maxHeight={maxHeight}
          overflow="hidden"
        >
          {/* 검색 입력 (옵션이 많을 때) */}
          {options.length > 10 && (
            <Box p={2} borderBottom="1px solid" borderColor="gray.200">
              <input
                ref={searchRef}
                type="text"
                placeholder="검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </Box>
          )}

          {/* 옵션 목록 */}
          <Box maxHeight={maxHeight} overflowY="auto">
            {filteredOptions.length === 0 ? (
              <Box p={3} textAlign="center">
                <Text fontSize="sm" color="font.purpleGray">
                  검색 결과가 없습니다
                </Text>
              </Box>
            ) : (
              <VStack spacing={0} align="stretch">
                {filteredOptions.map((option, index) => {
                  const isSelected = selectedValues.includes(option.value);

                  return (
                    <Box
                      key={option.value}
                      p={3}
                      cursor="pointer"
                      bg={isSelected ? 'primary.9' : 'transparent'}
                      color={isSelected ? 'white' : 'font.darkNavy'}
                      _hover={{
                        bg: isSelected ? 'primary.10' : 'font.offWhite',
                      }}
                      onClick={() => toggleOption(option.value)}
                      borderBottom={index < filteredOptions.length - 1 ? '1px solid' : 'none'}
                      borderColor="gray.100"
                    >
                      {renderOption ? (
                        renderOption(option, isSelected)
                      ) : (
                        <HStack justify="space-between" align="center">
                          <Text fontSize="sm">{option.label}</Text>
                          {isSelected && <Text fontSize="sm">✓</Text>}
                        </HStack>
                      )}
                    </Box>
                  );
                })}
              </VStack>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Dropdown;
