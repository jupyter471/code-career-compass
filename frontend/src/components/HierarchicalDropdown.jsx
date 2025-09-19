import React, { useState, useRef, useEffect } from 'react';
import { Box, Text, VStack, HStack, IconButton } from '@chakra-ui/react';

const HierarchicalDropdown = ({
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
  bg = 'white',
  borderColor = 'neutral.blueGray',

  // 비활성화
  isDisabled = false,

  // 선택된 항목 표시 여부
  showSelectedItems = true,

  // 기타
  ...rest
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const dropdownRef = useRef(null);

  // 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 카테고리와 하위 항목 분리
  const categories = options.filter((option) => option.isCategory);
  const subOptions = options.filter((option) => !option.isCategory);

  // 모든 옵션들 (검색 기능 제거)
  const filteredOptions = options;

  // 선택된 값들
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];
  const selectedOptions = options.filter((option) => selectedValues.includes(option.value));

  // 카테고리 토글
  const toggleCategory = (categoryValue) => {
    if (isDisabled) return;

    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryValue)) {
      newExpanded.delete(categoryValue);
    } else {
      newExpanded.add(categoryValue);
    }
    setExpandedCategories(newExpanded);
  };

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
    }
  };

  // 드롭다운 열기/닫기
  const toggleDropdown = () => {
    if (isDisabled) return;
    setIsOpen(!isOpen);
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

  // 카테고리별 옵션 렌더링
  const renderCategoryOptions = () => {
    // 일반 모드일 때는 좌우 분할 레이아웃
    return (
      <HStack spacing={0} align="stretch" height="300px">
        {/* 왼쪽: 상위 직무 선택 */}
        <Box flex={1} borderRight="1px solid" borderColor="gray.200">
          <Box p={3}>
            <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap={2}>
              {categories.map((category) => {
                const isSelected = expandedCategories.has(category.value);

                return (
                  <Box
                    key={category.value}
                    p={2}
                    cursor="pointer"
                    bg={isSelected ? 'primary.9' : 'white'}
                    color={isSelected ? 'white' : 'font.darkNavy'}
                    border="1px solid"
                    borderColor={isSelected ? 'primary.9' : 'gray.200'}
                    borderRadius="md"
                    textAlign="left"
                    fontSize="xs"
                    fontWeight="medium"
                    _hover={{
                      bg: isSelected ? 'primary.10' : 'font.offWhite',
                      borderColor: isSelected ? 'primary.10' : 'primary.9',
                    }}
                    onClick={() => toggleCategory(category.value)}
                    transition="all 0.2s ease-in-out"
                  >
                    <Text>{category.label.replace('### ', '')}</Text>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* 오른쪽: 하위 직무 선택 */}
        <Box flex={1}>
          <Box p={3} height="100%" overflowY="auto">
            {expandedCategories.size === 0 ? (
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                height="100%"
                color="font.purpleGray"
              >
                <Text fontSize="sm">직무 대분류를 선택해주세요.</Text>
              </Box>
            ) : (
              <VStack spacing={3} align="stretch">
                {Array.from(expandedCategories).map((categoryValue) => {
                  const categorySubOptions = subOptions.filter(
                    (option) => option.parent === categoryValue,
                  );
                  const category = categories.find((cat) => cat.value === categoryValue);

                  return (
                    <Box key={categoryValue}>
                      <Text fontSize="sm" fontWeight="600" color="font.darkNavy" mb={2}>
                        {category?.label}
                      </Text>
                      <Box
                        display="grid"
                        gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))"
                        gap={2}
                      >
                        {categorySubOptions.map((option) => {
                          const isSelected = selectedValues.includes(option.value);

                          return (
                            <Box
                              key={option.value}
                              p={2}
                              cursor="pointer"
                              bg={isSelected ? 'primary.9' : 'white'}
                              color={isSelected ? 'white' : 'font.darkNavy'}
                              border="1px solid"
                              borderColor={isSelected ? 'primary.9' : 'gray.200'}
                              borderRadius="md"
                              textAlign="center"
                              fontSize="xs"
                              fontWeight="medium"
                              _hover={{
                                bg: isSelected ? 'primary.10' : 'font.offWhite',
                                borderColor: isSelected ? 'primary.10' : 'primary.9',
                              }}
                              onClick={() => toggleOption(option.value)}
                              transition="all 0.2s ease-in-out"
                            >
                              <Text>{option.label}</Text>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  );
                })}
              </VStack>
            )}
          </Box>
        </Box>
      </HStack>
    );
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
        bg="transparent"
        borderBottom="1px solid"
        borderColor={isOpen ? 'primary.9' : borderColor}
        p={3}
        cursor={isDisabled ? 'not-allowed' : 'pointer'}
        onClick={toggleDropdown}
        opacity={isDisabled ? 0.6 : 1}
        transition="all 0.2s ease-in-out"
        _hover={!isDisabled ? { borderColor: 'primary.9' } : {}}
      >
        <HStack justify="space-between" align="center">
          <Box flex={1} minWidth={0}>
            <Text fontSize="sm" fontWeight="medium" color="font.darkNavy" textAlign="left">
              {getHeaderText()}
            </Text>
          </Box>

          <HStack spacing={2}>
            {/* 화살표 아이콘 */}
            <Box
              transform={isOpen ? 'rotate(0deg)' : 'rotate(180deg)'}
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
          shadow="0 4px 12px rgba(0, 0, 0, 0.1)"
          zIndex={1000}
          mt={1}
          maxHeight={maxHeight}
          overflow="hidden"
        >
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
                {renderCategoryOptions()}
              </VStack>
            )}
          </Box>
        </Box>
      )}

      {/* 선택된 항목들 (드롭다운 외부 하단) */}
      {showSelectedItems && selectedOptions.length > 0 && (
        <Box mt={2} p={3} bg="font.offWhite" borderRadius="md">
          {renderSelectedItems()}
        </Box>
      )}
    </Box>
  );
};

export default HierarchicalDropdown;
