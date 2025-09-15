import React from 'react';
import { Box, Text, VStack, HStack, Badge } from '@chakra-ui/react';
import Card from './Card';
import Button from './Button';

// 아이콘 컴포넌트들 (실제로는 아이콘 라이브러리 사용)
const TrendIcon = () => <Box w={4} h={4} bg="red.500" borderRadius="sm" />;

const RocketIcon = () => <Box w={4} h={4} bg="red.500" borderRadius="sm" />;

const FlameIcon = () => <Box w={4} h={4} bg="red.500" borderRadius="sm" />;

const BookmarkIcon = () => <Box w={4} h={4} bg="primary.9" borderRadius="sm" />;

export default function CardExamples() {
  return (
    <VStack spacing={8} p={8} align="stretch" maxWidth="1200px" mx="auto">
      <Text fontSize="2xl" fontWeight="bold" textAlign="center" mb={4}>
        Card 컴포넌트 사용 예시
      </Text>

      {/* 기본 카드 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          기본 카드
        </Text>
        <Card title="기본 카드 제목" subtitle="기본 카드 부제목입니다">
          <Text>이것은 기본 카드의 내용입니다. 다양한 정보를 표시할 수 있습니다.</Text>
        </Card>
      </Box>

      {/* 아이콘이 있는 카드 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          아이콘이 있는 카드
        </Text>
        <Card
          title="관심도 추이"
          subtitle="java 관련 스택오버플로우 게시글 수(연도별)"
          headerIcon={<TrendIcon />}
        >
          <VStack spacing={3} align="stretch">
            <Text fontSize="sm" color="font.purpleGray">
              2025년 상반기 게시글 수: 3,256
            </Text>
            <Box
              h={20}
              bg="gray.100"
              borderRadius="md"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Text fontSize="sm" color="gray.600">
                차트 영역
              </Text>
            </Box>
          </VStack>
        </Card>
      </Box>

      {/* 액션이 있는 카드 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          액션이 있는 카드
        </Text>
        <Card
          title="선배들의 발자취"
          subtitle="Java와 함께 자주 사용되는 기술 스택"
          headerIcon={<RocketIcon />}
          footerAction={
            <Button size="sm" variant="outline" colorPalette="primary">
              다른 기술 스택 보기
            </Button>
          }
        >
          <VStack spacing={3} align="stretch">
            <Box p={3} bg="font.offWhite" borderRadius="md">
              <Text fontWeight="medium" mb={1}>
                Spring Boot
              </Text>
              <Text fontSize="sm" color="font.purpleGray">
                Java 웹 애플리케이션 프레임워크
              </Text>
            </Box>
            <Box p={3} bg="font.offWhite" borderRadius="md">
              <Text fontWeight="medium" mb={1}>
                Hibernate
              </Text>
              <Text fontSize="sm" color="font.purpleGray">
                자바와 DB를 매핑해주는 ORM 프레임워크
              </Text>
            </Box>
            <Box p={3} bg="font.offWhite" borderRadius="md">
              <Text fontWeight="medium" mb={1}>
                Gradle
              </Text>
              <Text fontSize="sm" color="font.purpleGray">
                빌드 & 의존성 관리 도구
              </Text>
            </Box>
          </VStack>
        </Card>
      </Box>

      {/* 클릭 가능한 기술 스택 카드들 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          클릭 가능한 기술 스택 카드들
        </Text>
        <HStack spacing={4} align="stretch">
          <Card
            size="sm"
            title="Spring Boot"
            subtitle="Java 웹 애플리케이션 프레임워크"
            isClickable
            onClick={() => alert('Spring Boot 상세 정보를 보여줍니다!')}
            flex={1}
            headerIcon={<Box w={3} h={3} bg="green.500" borderRadius="full" />}
          >
            <VStack spacing={2} align="stretch">
              <Text fontSize="xs" color="font.purpleGray">
                인기도: ⭐⭐⭐⭐⭐
              </Text>
              <Text fontSize="xs" color="font.purpleGray">
                학습 난이도: 중급
              </Text>
            </VStack>
          </Card>

          <Card
            size="sm"
            title="Hibernate"
            subtitle="자바와 DB를 매핑해주는 ORM 프레임워크"
            isClickable
            onClick={() => alert('Hibernate 상세 정보를 보여줍니다!')}
            flex={1}
            headerIcon={<Box w={3} h={3} bg="blue.500" borderRadius="full" />}
          >
            <VStack spacing={2} align="stretch">
              <Text fontSize="xs" color="font.purpleGray">
                인기도: ⭐⭐⭐⭐
              </Text>
              <Text fontSize="xs" color="font.purpleGray">
                학습 난이도: 중급
              </Text>
            </VStack>
          </Card>

          <Card
            size="sm"
            title="Gradle"
            subtitle="빌드 & 의존성 관리 도구"
            isClickable
            onClick={() => alert('Gradle 상세 정보를 보여줍니다!')}
            flex={1}
            headerIcon={<Box w={3} h={3} bg="purple.500" borderRadius="full" />}
          >
            <VStack spacing={2} align="stretch">
              <Text fontSize="xs" color="font.purpleGray">
                인기도: ⭐⭐⭐⭐
              </Text>
              <Text fontSize="xs" color="font.purpleGray">
                학습 난이도: 초급
              </Text>
            </VStack>
          </Card>
        </HStack>
      </Box>

      {/* 클릭 가능한 카드 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          클릭 가능한 카드
        </Text>
        <Card
          title="인기 컨텐츠"
          subtitle="java 관련 스택오버플로우 인기 게시글"
          headerIcon={<FlameIcon />}
          isClickable
          onClick={() => alert('카드가 클릭되었습니다!')}
        >
          <VStack spacing={4} align="stretch">
            <Box>
              <Text fontWeight="medium" mb={2}>
                How do I read / convert an InputStream into a String in Java?
              </Text>
              <Text fontSize="sm" color="font.purpleGray" mb={3}>
                If you have a java.io.InputStream object, how should you process that object and
                produce a String?
              </Text>
              <Box p={3} bg="gray.50" borderRadius="md" fontFamily="mono" fontSize="sm">
                public String convertStreamToString(InputStream is) {'{//???}'}
              </Box>
            </Box>
            <HStack justify="space-between">
              <Text fontSize="xs" color="font.purpleGray">
                2008.11.21
              </Text>
              <Badge colorPalette="green">추천 4708</Badge>
            </HStack>
          </VStack>
        </Card>
      </Box>

      {/* 다양한 크기 카드들 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          다양한 크기 카드들
        </Text>
        <HStack spacing={4} align="stretch">
          <Card size="sm" title="작은 카드" subtitle="sm 크기" flex={1}>
            <Text fontSize="sm">작은 크기의 카드입니다.</Text>
          </Card>
          <Card size="md" title="중간 카드" subtitle="md 크기 (기본)" flex={1}>
            <Text>중간 크기의 카드입니다.</Text>
          </Card>
          <Card size="lg" title="큰 카드" subtitle="lg 크기" flex={1}>
            <Text fontSize="lg">큰 크기의 카드입니다.</Text>
          </Card>
        </HStack>
      </Box>

      {/* 다양한 변형 카드들 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          다양한 변형 카드들
        </Text>
        <HStack spacing={4} align="stretch">
          <Card variant="default" title="기본 카드" flex={1}>
            <Text>기본 스타일의 카드입니다.</Text>
          </Card>
          <Card variant="elevated" title="강조 카드" flex={1}>
            <Text>그림자가 강조된 카드입니다.</Text>
          </Card>
          <Card variant="outlined" title="테두리 카드" flex={1}>
            <Text>테두리가 강조된 카드입니다.</Text>
          </Card>
          <Card variant="filled" title="채워진 카드" flex={1}>
            <Text>배경이 채워진 카드입니다.</Text>
          </Card>
        </HStack>
      </Box>

      {/* 복합 예시 - 이미지와 유사한 레이아웃 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          복합 예시 (이미지와 유사한 레이아웃)
        </Text>
        <HStack spacing={6} align="stretch">
          {/* 왼쪽 카드 */}
          <Card
            title="관심도 추이"
            subtitle="java 관련 스택오버플로우 게시글 수(연도별)"
            headerIcon={<TrendIcon />}
            flex={1}
          >
            <VStack spacing={3} align="stretch">
              <Text fontSize="sm" color="font.purpleGray">
                2025년 상반기 게시글 수: 3,256
              </Text>
              <Box
                h={24}
                bg="gray.100"
                borderRadius="md"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="sm" color="gray.600">
                  차트 영역
                </Text>
              </Box>
            </VStack>
          </Card>

          {/* 오른쪽 카드 */}
          <Card
            title="선배들의 발자취"
            subtitle="Java와 함께 자주 사용되는 기술 스택"
            headerIcon={<RocketIcon />}
            footerAction={
              <Button size="sm" variant="outline" colorPalette="primary">
                다른 기술 스택 보기
              </Button>
            }
            flex={1}
          >
            <VStack spacing={2} align="stretch">
              <Card
                size="sm"
                title="Spring Boot"
                subtitle="Java 웹 애플리케이션 프레임워크"
                isClickable
                onClick={() => alert('Spring Boot 상세 정보!')}
                headerIcon={<Box w={2} h={2} bg="green.500" borderRadius="full" />}
                p={2}
                shadow="none"
                bg="font.offWhite"
                border="none"
              >
                <Text fontSize="xs" color="font.purpleGray">
                  인기도: ⭐⭐⭐⭐⭐
                </Text>
              </Card>

              <Card
                size="sm"
                title="Hibernate"
                subtitle="자바와 DB를 매핑해주는 ORM 프레임워크"
                isClickable
                onClick={() => alert('Hibernate 상세 정보!')}
                headerIcon={<Box w={2} h={2} bg="blue.500" borderRadius="full" />}
                p={2}
                shadow="none"
                bg="font.offWhite"
                border="none"
              >
                <Text fontSize="xs" color="font.purpleGray">
                  인기도: ⭐⭐⭐⭐
                </Text>
              </Card>

              <Card
                size="sm"
                title="Gradle"
                subtitle="빌드 & 의존성 관리 도구"
                isClickable
                onClick={() => alert('Gradle 상세 정보!')}
                headerIcon={<Box w={2} h={2} bg="purple.500" borderRadius="full" />}
                p={2}
                shadow="none"
                bg="font.offWhite"
                border="none"
              >
                <Text fontSize="xs" color="font.purpleGray">
                  인기도: ⭐⭐⭐⭐
                </Text>
              </Card>
            </VStack>
          </Card>
        </HStack>
      </Box>
    </VStack>
  );
}
