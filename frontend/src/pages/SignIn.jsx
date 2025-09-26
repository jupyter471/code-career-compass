import React, { useState } from 'react';
import axios from '../api/axios';
import { Box, Text, VStack, HStack, Link, Image } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import backgroundImage from '../assets/background.png';
import logoWhite from '../assets/logo-white.png';
import { toast } from 'react-toastify'; // ✅ 추가: toast 사용

function SignIn() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // ✅ 공통 토스트 옵션 (네가 준 디자인 그대로)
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

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
      };
      const res = await axios.post('/members/login', payload);
      console.log('=== API 응답 전체 데이터 ===');
      console.log('전체 응답:', res.data);
      console.log('응답 키들:', Object.keys(res.data));
      console.log('nickname 필드:', res.data.nickname);
      console.log('name 필드:', res.data.name);
      console.log('accessToken 필드:', res.data.accessToken);

      const { accessToken, nickname, name } = res.data;

      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);

        // 기존 사용자 정보 확인 (재로그인 시 닉네임 보존)
        const existingUserInfo = localStorage.getItem('userInfo');
        const tempUserInfo = localStorage.getItem('tempUserInfo');

        console.log('=== SignIn 페이지 닉네임 디버깅 ===');
        console.log('API 응답 - nickname:', nickname);
        console.log('API 응답 - name:', name);
        console.log('기존 사용자 정보:', existingUserInfo);
        console.log('임시 저장된 사용자 정보:', tempUserInfo);
        console.log('이메일 앞부분:', formData.email.split('@')[0]);

        let finalNickname = nickname || name || formData.email.split('@')[0];
        console.log('초기 닉네임:', finalNickname);

        // 우선순위: 기존 userInfo > tempUserInfo > API 응답 > 이메일 앞부분
        if (existingUserInfo) {
          try {
            const existingInfo = JSON.parse(existingUserInfo);
            console.log('파싱된 기존 정보:', existingInfo);
            if (existingInfo.nickname && existingInfo.nickname !== formData.email.split('@')[0]) {
              finalNickname = existingInfo.nickname;
              console.log('기존 닉네임 사용:', finalNickname);
            }
          } catch (error) {
            console.error('기존 사용자 정보 파싱 오류:', error);
          }
        } else if (tempUserInfo) {
          try {
            const tempInfo = JSON.parse(tempUserInfo);
            console.log('파싱된 임시 정보:', tempInfo);
            finalNickname = tempInfo.nickname || finalNickname;
            console.log('임시 정보에서 닉네임 사용:', finalNickname);
            // 임시 정보 사용 후 삭제
            localStorage.removeItem('tempUserInfo');
          } catch (error) {
            console.error('임시 사용자 정보 파싱 오류:', error);
          }
        }

        // 닉네임이 여전히 이메일 앞부분인 경우 API 응답 확인
        if (finalNickname === formData.email.split('@')[0] && (nickname || name)) {
          finalNickname = nickname || name;
          console.log('API에서 받은 닉네임으로 변경:', finalNickname);
        }

        console.log('최종 선택된 닉네임:', finalNickname);

        // 사용자 정보 저장
        const userInfo = {
          nickname: finalNickname,
        };
        console.log('저장할 사용자 정보:', userInfo); // 디버깅용
        localStorage.setItem('userInfo', JSON.stringify(userInfo));

        setSuccess(true);

        // ✅ alert → toast.success
        toast.success('로그인 성공!', toastOpts);

        navigate('/'); // home.jsx로 이동
      } else {
        setError('로그인에 실패했습니다.');
        // ✅ 실패 토스트
        toast.error('로그인에 실패했습니다.', toastOpts);
      }
    } catch (err) {
      // 서버에서 오는 에러 메시지가 있다면 사용하고, 없다면 기본 메시지 사용
      const errorMessage =
        err.response?.data?.message || '로그인에 실패했습니다. 입력 정보를 확인해주세요.';
      setError(errorMessage);
      // ✅ 실패 토스트
      toast.error(errorMessage, toastOpts);
    }
  };

  const handleSignUpClick = () => {
    navigate('/signup');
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
          <Box>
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
            로그인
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

              {/* Sign Up Link */}
              <HStack justify="center">
                <Text color="white" fontSize="sm" fontWeight="300">
                  아직 회원이 아니신가요?{' '}
                  <Link
                    color="white"
                    textDecoration="underline"
                    cursor="pointer"
                    onClick={handleSignUpClick}
                    _hover={{ color: 'purple.200' }}
                  >
                    Sign up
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
                  로그인 성공!
                </Text>
              )}

              {/* Sign In Button */}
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
                Sign In
              </Button>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Box>
  );
}

export default SignIn;
