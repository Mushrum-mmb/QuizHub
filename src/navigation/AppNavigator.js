
const screenConfig = {
  home: {
    title: 'Tổng quan',
    subtitle: 'Theo dõi hoạt động học tập của bạn',
    activeScreen: 'home',
  },

  subjects: {
    title: 'Môn học',
    subtitle: 'Khám phá các môn học của bạn',
    activeScreen: 'subjects',
  },
home: {
    title: 'Tổng quan',
    subtitle: 'Chào mừng bạn quay trở lại QuizHub',
    activeScreen: 'home',
  },
  exams: {
    title: 'Danh sách bài thi',
    subtitle: 'Lựa chọn bài thi phù hợp để bắt đầu',
    activeScreen: 'subjects',
  },

  quiz: {
    title: 'Đang làm bài thi',
    subtitle: 'Tập trung hoàn thành bài thi của bạn',
    activeScreen: 'subjects',
  },

  result: {
    title: 'Kết quả bài thi',
    subtitle: 'Xem lại kết quả và đánh giá quá trình học tập',
    activeScreen: 'subjects',
  },

  history: {
    title: 'Lịch sử thi',
    subtitle: 'Theo dõi những bài thi bạn đã hoàn thành',
    activeScreen: 'history',
  },
  profile: {
    title: 'Hồ sơ cá nhân',
    subtitle: 'Quản lý thông tin tài khoản của bạn',
    activeScreen: 'profile',
  },

  changePassword: {
    title: 'Đổi mật khẩu',
    subtitle: 'Cập nhật mật khẩu đăng nhập',
    activeScreen: 'profile',
  },
};

export function getScreenConfig(screen) {
  return screenConfig[screen] || screenConfig.home;
}

export default screenConfig;
