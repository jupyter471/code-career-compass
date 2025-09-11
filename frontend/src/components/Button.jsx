import React, { forwardRef } from 'react';
import { Button as ChakraButton } from '@chakra-ui/react';

/**
 * 공통 버튼
 * - colorScheme: "primary"를 기본값으로 사용 (테마 colorPalette.primary.* 필요)
 * - borderRadius: "2xl" (theme.radii.2xl) 기본
 * - variant: "solid" | "outline" | "ghost" 등 Chakra 표준 사용
 * - size: "sm" | "md" | "lg" 등 Chakra 표준 사용
 */
const Button = forwardRef(function Button(
  {
    children,
    colorScheme = 'primary',
    variant = 'solid',
    size = 'md',
    borderRadius = '2xl',
    isDisabled = false,
    isLoading = false,
    leftIcon,
    rightIcon,
    ...rest
  },
  ref,
) {
  return (
    <ChakraButton
      ref={ref}
      colorScheme={colorScheme}
      variant={variant}
      size={size}
      borderRadius={borderRadius}
      isDisabled={isDisabled}
      isLoading={isLoading}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      {...rest}
    >
      {children}
    </ChakraButton>
  );
});

export default Button;
