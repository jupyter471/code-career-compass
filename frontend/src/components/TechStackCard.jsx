import React from 'react';
import { Box, Text } from '@chakra-ui/react';

const TechStackCard = ({
  // 기본 props
  name,
  color = 'primary.9',
  icon,
  index = 0, // 카드 인덱스 추가

  // 스타일 props
  size = 'md', // 'sm', 'md', 'lg'
  variant = 'default', // 'default', 'outlined', 'minimal'

  // 상호작용 props
  isClickable = false,
  isSelected = false,
  onClick,

  // 기타
  isDisabled = false,
  ...rest
}) => {
  // 크기별 스타일
  const sizeStyles = {
    sm: {
      width: '100px',
      height: '100px',
      fontSize: 'xs',
      iconSize: '16px',
    },
    md: {
      width: '120px',
      height: '120px',
      fontSize: 'sm',
      iconSize: '20px',
    },
    lg: {
      width: '140px',
      height: '140px',
      fontSize: 'md',
      iconSize: '24px',
    },
  };

  // 변형별 스타일
  const variantStyles = {
    default: {
      shadow: 'sm',
      border: 'none',
    },
    outlined: {
      shadow: 'none',
      border: '2px solid',
      borderColor: isSelected ? color : 'gray.200',
    },
    minimal: {
      shadow: 'none',
      border: '1px solid',
      borderColor: 'gray.100',
    },
  };

  const currentSize = sizeStyles[size];
  const currentVariant = variantStyles[variant];

  // 두 가지 색상을 번갈아가며 사용
  const cardColors = ['#36414E', '#3C3B66'];
  const cardColor = cardColors[index % 2];

  const handleClick = () => {
    if (isDisabled || !isClickable) return;
    onClick?.(name);
  };

  return (
    <Box
      width={currentSize.width}
      height={currentSize.height}
      bg="white"
      borderRadius="lg"
      overflow="hidden"
      cursor={isClickable && !isDisabled ? 'pointer' : 'default'}
      opacity={isDisabled ? 0.6 : 1}
      transform={isSelected ? 'scale(1.05)' : 'scale(1)'}
      transition="all 0.2s ease-in-out"
      _hover={
        isClickable && !isDisabled
          ? {
              shadow: 'md',
              transform: 'translateY(-2px)',
            }
          : {}
      }
      {...currentVariant}
      {...rest}
      onClick={handleClick}
    >
      {/* 상단 색상 영역 */}
      <Box
        height="70%"
        bg={cardColor}
        display="flex"
        alignItems="center"
        justifyContent="center"
        position="relative"
      >
        {/* 아이콘이 있는 경우 */}
        {icon && (
          <Box fontSize={currentSize.iconSize} color="white" opacity={0.8}>
            {icon}
          </Box>
        )}

        {/* 선택 상태 표시 */}
        {isSelected && (
          <Box
            position="absolute"
            top="8px"
            right="8px"
            width="16px"
            height="16px"
            bg="white"
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="10px"
            color={color}
            fontWeight="bold"
          >
            ✓
          </Box>
        )}
      </Box>

      {/* 하단 텍스트 영역 */}
      <Box
        height="30%"
        bg="white"
        display="flex"
        alignItems="center"
        justifyContent="center"
        px={2}
      >
        <Text
          fontSize={currentSize.fontSize}
          fontWeight="medium"
          color="font.darkNavy"
          textAlign="center"
          noOfLines={2}
          lineHeight="tight"
        >
          {name}
        </Text>
      </Box>
    </Box>
  );
};

export default TechStackCard;
