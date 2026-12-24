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

  it('처리방침이 바뀐다는 안내와 처리방침 링크를 보여 준다', () => {
    renderContent();

    expect(screen.getByText(/서비스 종료에 맞춰 개인정보 처리방침이 바뀝니다\./)).toHaveTextContent(
      '바뀌는 내용과 시행일은 처리방침에서 확인해 주세요.',
    );
    expect(screen.getByRole('link', { name: '처리방침' })).toHaveAttribute(
      'href',
      'https://nuung.notion.site/privacy-policy',
    );
  });
});
