import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { Content } from '../Content';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('holy-loader', () => ({
  startHolyLoader: jest.fn(),
  stopHolyLoader: jest.fn(),
}));

jest.mock('../../../lib/apis/user.request', () => ({
  login: jest.fn(),
  sampleLogin: jest.fn(),
}));

const renderContent = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Content />
    </QueryClientProvider>,
  );

describe('로그인 Content 서비스 종료 안내', () => {
  it('종료 일시와 새 통계가 쌓이지 않는다는 안내를 보여 준다', () => {
    renderContent();

    expect(
      screen.getByText(/Velog Dashboard는 12월 31일 밤 11시에 서비스를 종료합니다\./),
    ).toHaveTextContent('새 통계는 더 이상 쌓이지 않습니다.');
  });
});
