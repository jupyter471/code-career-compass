import React, { useState } from 'react';
import axios from '../api/axios';
import { Box, Text, VStack, HStack, Link, Image } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import backgroundImage from '../assets/background.png';
import logoWhite from '../assets/logo-white.png';
import { toast } from 'react-toastify'; // ✅ 추가

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    nickname: '',
    password: '',
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // ✅ 공통 토스트 옵션 (네가 준 디자인)
  const toastOpts = {
    style: { background: '#F4F7FB', color: '#36384C' },
    progressStyle: { background: '#A3A5C1' },
    position: 'top-center',
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      // API 요구에 맞게 nickname → name으로 변환
      const payload = {
        name: formData.nickname,
        password: formData.password,
        email: formData.email,
      };
      const res = await axios.post('/members/register', payload);
      console.log('=== 회원가입 API 응답 ===');
      console.log('회원가입 응답:', res.data);

      // 회원가입 시 닉네임을 localStorage에 임시 저장
      const tempUserInfo = {
        nickname: formData.nickname,
      };
      localStorage.setItem('tempUserInfo', JSON.stringify(tempUserInfo));
      console.log('회원가입 시 저장된 닉네임:', formData.nickname);
      console.log('임시 저장된 정보:', tempUserInfo);

      // 추가: userInfo도 바로 설정 (API가 닉네임을 반환하지 않는 경우 대비)
      const userInfo = {
        nickname: formData.nickname,
      };
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
      console.log('userInfo도 바로 설정:', userInfo);

      setSuccess(true);

      // ✅ alert → toast.success
      toast.success('회원가입이 완료되었습니다!', toastOpts);

      navigate('/signin');
    } catch (err) {
      // 서버에서 오는 에러 메시지가 있다면 사용하고, 없다면 기본 메시지 사용
      const errorMessage =
        err.response?.data?.message || '회원가입에 실패했습니다. 입력 정보를 확인해주세요.';
      setError(errorMessage);
      // ✅ 실패 알림
      toast.error(errorMessage, toastOpts);
    }
  };

  const handleSignInClick = () => {
    navigate('/signin');
  };

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <Box
      minH="100vh"
      w="100vw"
      display="flex"
      alignItems="center"
      justifyContent="center"
      backgroundImage={`url(${backgroundImage})`}
      backgroundSize="cover"
      backgroundPosition="center"
      backgroundRepeat="no-repeat"
      backgroundAttachment="fixed"
      p={0}
      m={0}
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
    >
      <Box>
        <VStack spacing={4} align="center" w="full" maxW="420px">
          {/* Logo */}
          <Box textAlign="center" mb={4}>
            <Image
              src={logoWhite}
              alt="Code Career Compass"
              boxSize="90px"
              objectFit="contain"
              mx="auto"
              display="block"
              filter="brightness(0) invert(1)"
              cursor="pointer"
              onClick={handleLogoClick}
              _hover={{ opacity: 0.8 }}
            />
          </Box>

          {/* Title */}
          <Text fontSize="2xl" fontWeight="400" color="white" textAlign="center" mt={-4} mb={2}>
            회원가입
          </Text>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <VStack spacing={2} align="stretch">
              {/* Email Input */}
              <Box>
                <Text color="white" mb={1} fontSize="sm" fontWeight="300" textAlign="start">
                  Email
                </Text>
                <AuthInput
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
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
                <Text color="white" mb={1} fontSize="sm" fontWeight="300" textAlign="start">
                  Nickname
                </Text>
                <AuthInput
                  name="nickname"
                  type="text"
                  value={formData.nickname}
                  onChange={handleInputChange}
                  placeholder="Nickname"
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
                <Text color="white" mb={1} fontSize="sm" fontWeight="300" textAlign="start">
                  Password
                </Text>
                <AuthInput
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Password"
                  isRequired
                  bg="white"
                  borderColor="purple.300"
                  _focus={{ borderColor: 'purple.400' }}
                  borderRadius="xl"
                  _placeholder={{ color: 'gray.400' }}
                />
              </Box>

              {/* Sign In Link */}
              <HStack justify="center">
                <Text color="white" fontSize="sm" fontWeight="300">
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

              {/* 에러/성공 메시지 */}
              {error && (
                <Text color="red.300" fontSize="sm" textAlign="center">
                  {error}
                </Text>
              )}
              {success && (
                <Text color="green.300" fontSize="sm" textAlign="center">
                  회원가입이 완료되었습니다!
                </Text>
              )}

              {/* Sign Up Button */}
              <Button
                type="submit"
                size="md"
                w="100%"
                mt={4}
                bg="purple.600"
                color="white"
                _hover={{ bg: 'purple.700' }}
                _active={{ bg: 'purple.800' }}
                borderRadius="xl"
                fontWeight="600"
                fontSize="md"
                py={4}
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
