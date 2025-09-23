import React, { useEffect, useState } from 'react';
import { Box, Flex, HStack, Link as ChakraLink, Image, Text, Spacer } from '@chakra-ui/react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

import logoDark from '../assets/logo.png'; // 다크 로고
import logoLight from '../assets/logo-white.png'; // 화이트 로고
import { toaster } from './toaster';

// 사용법:
// <NavBar />                        -> 기존 자동 전환(홈+비스크롤에서만 화이트)
// <NavBar forceInverted />          -> 어떤 페이지든 항상 화이트 네비
export default function NavBar({ forceInverted = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState({ nickname: '사용자' });

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 로그인 상태 확인
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const savedUserInfo = localStorage.getItem('userInfo');

    if (token) {
      setIsLoggedIn(true);
      if (savedUserInfo) {
        setUserInfo(JSON.parse(savedUserInfo));
      }
    } else {
      setIsLoggedIn(false);
      setUserInfo({ nickname: '사용자' });
    }
  }, [location.pathname]); // 페이지 변경 시마다 로그인 상태 재확인

  const isHome = location.pathname === '/';
  const inverted = forceInverted || (isHome && !isScrolled);

  // 로그아웃 함수
  const handleLogout = () => {
    // localStorage에서 토큰과 사용자 정보 제거
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userInfo');

    // 상태 초기화
    setIsLoggedIn(false);
    setUserInfo({ nickname: '사용자' });

    // 홈페이지로 이동
    navigate('/');

    toaster.create({
      title: '로그아웃',
      description: '성공적으로 로그아웃되었습니다.',
      status: 'info',
      duration: 3000,
    });
  };

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg={isScrolled ? 'font.offWhite' : 'transparent'}
      transition="background-color 200ms ease, box-shadow 200ms ease"
      boxShadow={isScrolled ? 'sm' : 'none'}
      borderColor="neutral.darkGray"
      backdropFilter={isScrolled ? 'saturate(180%) blur(6px)' : 'none'}
    >
      <Flex
        as="nav"
        role="navigation"
        maxW="1200px"
        h={{ base: '64px', md: '72px' }}
        px={{ base: 4, md: 6 }}
        mx="auto"
        align="center"
      >
        {/* Left: Logo */}
        <ChakraLink
          as={Link}
          to="/"
          _hover={{ textDecoration: 'none' }}
          _focus={{ outline: 'none', boxShadow: 'none' }}
          _focusVisible={{ outline: 'none', boxShadow: 'none' }}
        >
          <Image src={inverted ? logoLight : logoDark} alt="CCC Logo" h="55px" />
        </ChakraLink>

        <Spacer />

        {/* Center: Menu */}
        <HStack spacing={{ base: 6, md: 14 }}>
          <MenuItem to="/trend" label="TREND" activePath="trend" inverted={inverted} />
          <MenuItem to="/board" label="MY BOARD" activePath="board" inverted={inverted} />
        </HStack>

        <Spacer />

        {/* Right: Auth */}
        {isLoggedIn ? (
          <HStack spacing={4}>
            <Text
              fontSize={{ base: 'sm', md: 'md' }}
              color={inverted ? 'white' : 'font.darkNavy'}
              fontWeight="500"
            >
              {userInfo.nickname}님
            </Text>
            <ChakraLink
              onClick={handleLogout}
              fontWeight="600"
              fontSize={{ base: 'sm', md: 'lg' }}
              color={inverted ? 'white' : 'font.darkNavy'}
              border="0"
              cursor="pointer"
              _hover={{ color: inverted ? 'white' : 'font.darkNavy', textDecoration: 'none' }}
              _focus={{ outline: 'none', boxShadow: 'none' }}
              _focusVisible={{ outline: 'none', boxShadow: 'none' }}
            >
              Log Out
            </ChakraLink>
          </HStack>
        ) : (
          <ChakraLink
            as={NavLink}
            to="/signin"
            fontWeight="600"
            fontSize={{ base: 'sm', md: 'lg' }}
            color={inverted ? 'white' : 'font.darkNavy'}
            border="0"
            _hover={{ color: inverted ? 'white' : 'font.darkNavy', textDecoration: 'none' }}
            _focus={{ outline: 'none', boxShadow: 'none' }}
            _focusVisible={{ outline: 'none', boxShadow: 'none' }}
            _activeLink={{ color: inverted ? 'whiteAlpha.700' : 'font.purpleGray' }}
          >
            Sign In
          </ChakraLink>
        )}
      </Flex>
    </Box>
  );
}

function MenuItem({ to, label, activePath, inverted }) {
  const location = useLocation();
  const isActive = location.pathname.toLowerCase().includes(activePath);

  return (
    <ChakraLink
      as={NavLink}
      to={to}
      position="relative"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      px="2px"
      py="6px"
      border="0"
      _hover={{
        transform: 'translateY(-1px)',
        textDecoration: 'none',
        color: inverted ? 'white' : 'font.darkNavy',
      }}
      _focus={{ outline: 'none', boxShadow: 'none' }}
      _focusVisible={{ outline: 'none', boxShadow: 'none' }}
      transition="transform 150ms ease, color 150ms ease"
    >
      {/* 활성 동그라미 */}
      {isActive && (
        <Box
          position="absolute"
          top="-6px"
          w="6px"
          h="6px"
          borderRadius="full"
          bg={inverted ? 'white' : 'primary.9'}
          pointerEvents="none"
        />
      )}

      <Text
        fontWeight="600"
        letterSpacing="0.06em"
        fontSize={{ base: 'md', md: 'lg' }}
        color={
          isActive
            ? inverted
              ? 'whiteAlpha.700'
              : 'font.purpleGray'
            : inverted
              ? 'white'
              : 'font.darkNavy'
        }
      >
        {label}
      </Text>
    </ChakraLink>
  );
}
