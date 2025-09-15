import React, { forwardRef } from 'react';
import { Box, Text, VStack, HStack } from '@chakra-ui/react';

const Card = forwardRef(function Card(
  {
    // 기본 props
    children,
    className,

    // 카드 변형
    variant = 'default', // 'default', 'elevated', 'outlined', 'filled'
    size = 'md', // 'sm', 'md', 'lg'

    // 레이아웃
    padding,
    borderRadius = 'xl',

    // 헤더 관련
    title,
    subtitle,
    headerIcon,
    headerAction,

    // 푸터 관련
    footer,
    footerAction,

    // 스타일링
    bg = 'white',
    borderColor = 'neutral.blueGray',
    shadow,

    // 상호작용
    isClickable = false,
    isHoverable = true,
    onClick,

    // 반응형
    width,
    maxWidth,
    minHeight,

    ...rest
  },
  ref,
) {
  // 크기별 패딩 설정
  const getPadding = () => {
    if (padding) return padding;

    switch (size) {
      case 'sm':
        return { base: 4, md: 5 };
      case 'lg':
        return { base: 6, md: 8 };
      default: // md
        return { base: 5, md: 6 };
    }
  };

  // 그림자 설정
  const getShadow = () => {
    if (shadow) return shadow;

    switch (variant) {
      case 'elevated':
        return '0 4px 12px rgba(0, 0, 0, 0.1)';
      case 'outlined':
        return 'none';
      case 'filled':
        return '0 2px 8px rgba(0, 0, 0, 0.05)';
      default:
        return '0 2px 8px rgba(0, 0, 0, 0.05)';
    }
  };

  // 배경색 설정
  const getBackground = () => {
    if (bg !== 'white') return bg;

    switch (variant) {
      case 'filled':
        return 'font.offWhite';
      default:
        return 'white';
    }
  };

  // 테두리 설정
  const getBorder = () => {
    switch (variant) {
      case 'outlined':
        return '1px solid';
      case 'elevated':
      case 'filled':
      case 'default':
      default:
        return '1px solid';
    }
  };

  const cardProps = {
    ref,
    className,
    bg: getBackground(),
    border: getBorder(),
    borderColor: variant === 'outlined' ? borderColor : 'transparent',
    borderRadius,
    shadow: getShadow(),
    p: getPadding(),
    width,
    maxWidth,
    minHeight,
    cursor: isClickable ? 'pointer' : 'default',
    transition: 'all 0.2s ease-in-out',
    _hover:
      isHoverable && isClickable
        ? {
            shadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
            transform: 'translateY(-2px)',
          }
        : isHoverable
          ? {
              shadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            }
          : {},
    onClick: isClickable ? onClick : undefined,
    ...rest,
  };

  return (
    <Box {...cardProps}>
      <VStack spacing={4} align="stretch">
        {/* 헤더 영역 */}
        {(title || subtitle || headerIcon || headerAction) && (
          <HStack justify="space-between" align="flex-start">
            <HStack spacing={3} align="flex-start" flex={1}>
              {headerIcon && (
                <Box color="primary.9" fontSize="lg" mt={0.5} flexShrink={0}>
                  {headerIcon}
                </Box>
              )}
              <VStack spacing={1} align="flex-start" flex={1}>
                {title && (
                  <Text
                    fontSize={size === 'sm' ? 'md' : size === 'lg' ? 'xl' : 'lg'}
                    fontWeight="semibold"
                    color="font.darkNavy"
                    lineHeight="shorter"
                  >
                    {title}
                  </Text>
                )}
                {subtitle && (
                  <Text fontSize="sm" color="font.purpleGray" lineHeight="shorter">
                    {subtitle}
                  </Text>
                )}
              </VStack>
            </HStack>
            {headerAction && <Box flexShrink={0}>{headerAction}</Box>}
          </HStack>
        )}

        {/* 본문 영역 */}
        {children && <Box flex={1}>{children}</Box>}

        {/* 푸터 영역 */}
        {(footer || footerAction) && (
          <HStack justify="space-between" align="center" pt={2}>
            {footer && <Box flex={1}>{footer}</Box>}
            {footerAction && <Box flexShrink={0}>{footerAction}</Box>}
          </HStack>
        )}
      </VStack>
    </Box>
  );
});

export default Card;
