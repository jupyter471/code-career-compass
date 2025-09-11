import React, { forwardRef } from 'react';
import { Button as ChakraButton } from '@chakra-ui/react';

const Button = forwardRef(function Button(
  {
    variant = 'solid',
    borderRadius = '2xl',
    size = 'md',
    colorPalette = 'primary',
    leftIcon,
    rightIcon,
    children,
    ...rest
  },
  ref,
) {
  return (
    <ChakraButton
      ref={ref}
      variant={variant}
      size={size}
      colorPalette={colorPalette}
      borderRadius={borderRadius}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      {...(variant === 'solid' && colorPalette === 'primary'
        ? {
            bg: 'primary.9',
            color: 'white',
            _hover: { bg: 'primary.10' },
            _active: { bg: 'primary.11' },
          }
        : {})}
      {...(variant === 'solid' && colorPalette === 'accent'
        ? {
            bg: 'accent.9',
            color: 'white',
            _hover: { bg: 'accent.10' },
            _active: { bg: 'accent.11' },
          }
        : {})}
      {...rest}
    >
      {children}
    </ChakraButton>
  );
});

export default Button;
