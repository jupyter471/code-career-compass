import React, { useState } from 'react';
import { Box, Text, VStack, HStack, Button, SimpleGrid } from '@chakra-ui/react';
import TechStackItem from './TechStackCard';

export default function TechStackItemExamples() {
  // 선택된 기술 스택 상태
  const [selectedTechs, setSelectedTechs] = useState([]);

  // 기술 스택 데이터
  const techStacks = [
    { name: 'JAVA', color: 'red.500', icon: '☕' },
    { name: 'Python', color: 'blue.500', icon: '🐍' },
    { name: 'JavaScript', color: 'yellow.500', icon: '⚡' },
    { name: 'React', color: 'cyan.500', icon: '⚛️' },
    { name: 'Node.js', color: 'green.500', icon: '🟢' },
    { name: 'TypeScript', color: 'blue.600', icon: '📘' },
    { name: 'Vue.js', color: 'green.400', icon: '💚' },
    { name: 'Angular', color: 'red.600', icon: '🔴' },
    { name: 'Spring', color: 'green.600', icon: '🍃' },
    { name: 'Django', color: 'green.700', icon: '🎯' },
    { name: 'Flask', color: 'gray.600', icon: '🌶️' },
    { name: 'Express', color: 'gray.500', icon: '🚀' },
  ];

  // 기술 스택 선택/해제
  const toggleTechSelection = (techName) => {
    setSelectedTechs((prev) =>
      prev.includes(techName) ? prev.filter((name) => name !== techName) : [...prev, techName],
    );
  };

  return (
    <VStack spacing={8} p={8} align="stretch" maxWidth="1200px" mx="auto">
      <Box textAlign="center">
        <Text fontSize="2xl" fontWeight="bold" color="font.darkNavy" mb={2}>
          기술 스택 아이템 카드
        </Text>
        <Text fontSize="md" color="font.purpleGray">
          개별 기술 스택을 보여주는 카드 컴포넌트
        </Text>
      </Box>

      {/* 기본 예시 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          기본 예시 (클릭 가능)
        </Text>
        <SimpleGrid columns={{ base: 4, md: 6, lg: 8 }} spacing={4}>
          {techStacks.slice(0, 8).map((tech) => (
            <TechStackItem
              key={tech.name}
              name={tech.name}
              color={tech.color}
              icon={tech.icon}
              isClickable={true}
              isSelected={selectedTechs.includes(tech.name)}
              onClick={toggleTechSelection}
            />
          ))}
        </SimpleGrid>
      </Box>
    </VStack>
  );
}
