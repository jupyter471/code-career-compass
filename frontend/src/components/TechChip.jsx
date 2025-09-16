// TechChip.jsx
import { useCallback } from 'react';
import { Box, HStack, Text, Badge } from '@chakra-ui/react';

export default function TechChip({
  label,
  selected = false,
  disabled = false,
  count, // 숫자 넣으면 배지 표시
  onToggle, // (nextSelected: boolean) => void
  size = 'md', // "sm" | "md"
}) {
  const SIZES = {
    sm: { px: 3, py: 1.5, text: '12px', badge: '10px', gap: 1.5 },
    md: { px: 3.5, py: 2, text: '14px', badge: '11px', gap: 2 },
  };
  const s = SIZES[size] ?? SIZES.md;

  const handleToggle = useCallback(() => {
    if (!disabled && onToggle) onToggle(!selected);
  }, [disabled, onToggle, selected]);

  const onKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <Box
      as="div"
      role="button"
      aria-pressed={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={handleToggle}
      onKeyDown={onKeyDown}
      rounded="full"
      borderWidth="1px"
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      px={s.px}
      py={s.py}
      _focusVisible={{ boxShadow: '0 0 0 3px rgba(97,57,184,0.35)' }} // 포커스 링
      bg={selected ? 'primary.500' : 'white'}
      color={selected ? 'white' : 'font.darkNavy'}
      borderColor={selected ? 'primary.500' : 'gray.200'}
      opacity={disabled ? 0.5 : 1}
      transition="all 120ms ease-out"
      _hover={
        disabled
          ? {}
          : selected
            ? { bg: 'primary.600', borderColor: 'primary.600' }
            : { bg: 'gray.50' }
      }
    >
      <HStack spacing={s.gap}>
        <Text fontSize={s.text} fontWeight={selected ? 700 : 500} lineHeight="1">
          {label}
        </Text>
        {typeof count === 'number' && (
          <Badge
            fontSize={s.badge}
            rounded="full"
            variant="solid"
            bg={selected ? 'whiteAlpha.900' : 'gray.100'}
            color={selected ? 'primary.600' : 'gray.700'}
            px="1.5"
          >
            {count}
          </Badge>
        )}
      </HStack>
    </Box>
  );
}
