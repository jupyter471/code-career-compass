// components/SearchInput.jsx (Chakra v3)
import { useRef } from 'react';
import { Box, Input, Kbd, Field } from '@chakra-ui/react';

export default function SearchInput({
  value,
  placeholder = '기업명, 관심 기술 등을 입력하세요',
  onChange,
  onSubmit,
  onClear,
  autoFocus,
  isDisabled,
}) {
  const ref = useRef(null);

  const handleSubmit = () => {
    const v = (value ?? '').trim();
    if (v) onSubmit?.(v);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      onClear?.();
    }
  };

  return (
    <Field.Root disabled={isDisabled}>
      <Input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        size="md"
        borderRadius="2xl"
        bg="white"
        _placeholder={{ color: 'font.purpleGray' }}
        borderColor="neutral.blueGray"
        _hover={{ borderColor: 'primary.9' }}
        _focusVisible={{
          borderColor: 'primary.9',
          boxShadow: '0 0 0 2px var(--chakra-colors-primary-9)',
        }}
      />
    </Field.Root>
  );
}
