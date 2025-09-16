import React, { useState, useMemo } from 'react';
import { Box } from '@chakra-ui/react/box';
import { Text } from '@chakra-ui/react/text';
import { Input } from '@chakra-ui/react/input';
import { Button as ChakraButton } from '@chakra-ui/react/button';

// Reusable input for auth (signup/login)
// - Supports label, helper/error text, required marker
// - Password type gets a Show/Hide toggle
// - Optional left/right elements
function AuthInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  helperText,
  errorText,
  isRequired = false,
  leftElement,
  rightElement,
  autoComplete,
  size = 'md',
  colorPalette = 'primary',
  mb = 4,
  borderRadius = 'xl',
  ...rest
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType = useMemo(() => (isPassword && show ? 'text' : type), [isPassword, show, type]);
  const isInvalid = Boolean(errorText);

  return (
    <Box mb={mb}>
      {label ? (
        <Text as="label" htmlFor={name} mb={2} display="block">
          {label}
          {isRequired ? ' *' : ''}
        </Text>
      ) : null}

      <div style={{ position: 'relative' }}>
        {leftElement ? (
          <div
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          >
            {leftElement}
          </div>
        ) : null}

        <Input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          size={size}
          borderRadius={borderRadius}
          required={isRequired}
          paddingLeft={leftElement ? '2.25rem' : undefined}
          paddingRight={rightElement || isPassword ? '3rem' : undefined}
          variant="outline"
          _focus={{ borderColor: 'colorPalette.primary.9' }}
          _focusVisible={{ borderColor: 'colorPalette.primary.9' }}
          {...rest}
        />

        {rightElement ? (
          <div
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}
          >
            {rightElement}
          </div>
        ) : isPassword ? (
          <div
            style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
          >
            <ChakraButton
              variant="ghost"
              size="xs"
              colorPalette={colorPalette}
              onClick={() => setShow((prev) => !prev)}
              tabIndex={-1}
            >
              {show ? 'Hide' : 'Show'}
            </ChakraButton>
          </div>
        ) : null}
      </div>

      {helperText && !isInvalid ? (
        <Text mt={1} fontSize="sm" color="gray.500">
          {helperText}
        </Text>
      ) : null}
      {isInvalid ? (
        <Text mt={1} fontSize="sm" color="red.500">
          {errorText}
        </Text>
      ) : null}
    </Box>
  );
}

export default AuthInput;
