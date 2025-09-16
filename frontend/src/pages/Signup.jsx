import React, { useState } from 'react';
import { Box, Text, VStack, HStack, Link } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import backgroundImage from '../assets/background.png';
import logoWhite from '../assets/logo-white.png';

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    nickname: '',
    password: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // 회원가입 로직 구현
    console.log('Signup data:', formData);
  };

  const handleSignInClick = () => {
    navigate('/signin');
  };

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      backgroundImage={`url(${backgroundImage})`}
      backgroundSize="cover"
      backgroundPosition="center"
      backgroundRepeat="no-repeat"
      p={4}
    >
      <Box
        bg="rgba(0, 0, 0, 0.2)"
        backdropFilter="blur(5px)"
        borderRadius="2xl"
        p={10}
        w="100%"
        maxW="420px"
        boxShadow="2xl"
        border="1px solid rgba(255, 255, 255, 0.1)"
      >
        <VStack spacing={6} align="stretch">
          {/* Logo */}
          <Box textAlign="center" mb={4}>
            <img
              src={logoWhite}
              alt="Code Connect Campus"
              style={{
                height: '60px',
                marginBottom: '8px',
                filter: 'brightness(0) invert(1)',
              }}
            />
            <Text fontSize="sm" color="white" fontWeight="medium" opacity={0.9}>
              Code Connect Campus
            </Text>
          </Box>

          {/* Title */}
          <Text fontSize="2xl" fontWeight="bold" color="white" textAlign="center" mb={2}>
            회원가입
          </Text>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <VStack spacing={4} align="stretch">
              {/* Email Input */}
              <Box>
                <Text color="white" mb={2} fontSize="sm" fontWeight="medium">
                  Email
                </Text>
                <AuthInput
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Value"
                  isRequired
                  bg="white"
                  borderColor="purple.300"
                  _focus={{ borderColor: 'purple.400' }}
                  borderRadius="xl"
                  _placeholder={{ color: 'gray.400' }}
                />
              </Box>

              {/* Nickname Input */}
              <Box>
                <Text color="white" mb={2} fontSize="sm" fontWeight="medium">
                  Nickname
                </Text>
                <AuthInput
                  name="nickname"
                  type="text"
                  value={formData.nickname}
                  onChange={handleInputChange}
                  placeholder="Value"
                  isRequired
                  bg="white"
                  borderColor="purple.300"
                  _focus={{ borderColor: 'purple.400' }}
                  borderRadius="xl"
                  _placeholder={{ color: 'gray.400' }}
                />
              </Box>

              {/* Password Input */}
              <Box>
                <Text color="white" mb={2} fontSize="sm" fontWeight="medium">
                  Password
                </Text>
                <AuthInput
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Value"
                  isRequired
                  bg="white"
                  borderColor="purple.300"
                  _focus={{ borderColor: 'purple.400' }}
                  borderRadius="xl"
                  _placeholder={{ color: 'gray.400' }}
                />
              </Box>

              {/* Sign In Link */}
              <HStack justify="center" mt={2}>
                <Text color="white" fontSize="sm">
                  이미 회원이신가요?{' '}
                  <Link
                    color="white"
                    textDecoration="underline"
                    cursor="pointer"
                    onClick={handleSignInClick}
                    _hover={{ color: 'purple.200' }}
                  >
                    Sign In
                  </Link>
                </Text>
              </HStack>

              {/* Sign Up Button */}
              <Button
                type="submit"
                size="lg"
                w="100%"
                mt={4}
                bg="purple.600"
                color="white"
                _hover={{ bg: 'purple.700' }}
                _active={{ bg: 'purple.800' }}
                borderRadius="xl"
                fontWeight="medium"
                fontSize="md"
                py={6}
              >
                Sign Up
              </Button>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Box>
  );
}

export default Signup;
