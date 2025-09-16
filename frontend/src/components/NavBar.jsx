import React, { useEffect, useState } from "react";
import {
  Box,
  Flex,
  HStack,
  Link as ChakraLink,
  Image,
  Text,
  Spacer,
} from "@chakra-ui/react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoSrc from "../assets/logo.png"; // 로고 경로 맞게 수정!

export default function NavBar() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTrend = location.pathname.toLowerCase().includes("trend");
  const isBoard = location.pathname.toLowerCase().includes("board");

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg={isScrolled ? "font.offWhite" : "transparent"}
      transition="background-color 200ms ease, box-shadow 200ms ease"
      boxShadow={isScrolled ? "sm" : "none"}
      borderBottomWidth={isScrolled ? "1px" : "0"}
      // borderColor="neutral.darkGray"
      backdropFilter="saturate(180%) blur(6px)"
    >
      <Flex
        as="nav"
        role="navigation"
        maxW="1200px"
        h={{ base: "64px", md: "72px" }}
        px={{ base: 4, md: 6 }}
        mx="auto"
        align="center"
      >
        {/* Left: Logo */}
        <ChakraLink
          as={Link}
          to="/"
          _hover={{ textDecoration: "none" }}
          _focus={{ outline: "none", boxShadow: "none" }}
          _focusVisible={{ outline: "none", boxShadow: "none" }}
        >
          <Image src={logoSrc} alt="CCC Logo" h="55px" />
        </ChakraLink>

        <Spacer />

        {/* Center: Menu */}
        <HStack spacing={{ base: 6, md: 14 }}>
          <MenuItem to="/trend" label="TREND" active={isTrend} />
          <MenuItem to="/board" label="MY BOARD" active={isBoard} />
        </HStack>

        <Spacer />

        {/* Right: Auth */}
        <ChakraLink
          as={NavLink}
          to="/signin"
          fontWeight="600"
          fontSize={{ base: "sm", md: "lg" }}
          color="font.darkNavy"
          border="0"
          _hover={{ color: "font.darkNavy", textDecoration: "none" }}
          _focus={{ outline: "none", boxShadow: "none" }}
          _focusVisible={{ outline: "none", boxShadow: "none" }}
          _activeLink={{ color: "font.purpleGray" }}
        >
          Sign In
        </ChakraLink>

      </Flex>
    </Box>
  );
}

function MenuItem({ to, label, active }) {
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
        transform: "translateY(-1px)",
        textDecoration: "none",
        color: "font.darkNavy",
      }}
      _focus={{ outline: "none", boxShadow: "none" }}
      _focusVisible={{ outline: "none", boxShadow: "none" }}
      transition="transform 150ms ease, color 150ms ease"
    >
      {/* 활성 동그라미 */}
      {active && (
        <Box
          position="absolute"
          top="-6px"
          w="6px"
          h="6px"
          borderRadius="full"
          bg="primary.9" 
          pointerEvents="none"
        />
      )}

      <Text
        fontWeight="600"
        letterSpacing="0.06em"
        fontSize={{ base: "md", md: "lg" }}
        color={active ? "font.purpleGray" : "font.darkNavy"} 
      >
        {label}
      </Text>
    </ChakraLink>
  );
}

