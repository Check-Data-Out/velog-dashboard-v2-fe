import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { postList, postSummary, totalStats } from '@/lib/apis/dashboard.request';
import { me } from '@/lib/apis/user.request';
import { Content } from '../Content';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

jest.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: jest.fn(), inView: false }),
}));

jest.mock('../../../components/Summary', () => ({ Summary: () => null }));

jest.mock('../../../../lib/apis/dashboard.request', () => ({
  postList: jest.fn(),
  postSummary: jest.fn(),
  totalStats: jest.fn(),
}));

jest.mock('../../../../lib/apis/user.request', () => ({
  me: jest.fn(),
}));

const renderContent = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <Content />
    </QueryClientProvider>,
  );
};

describe('메인 Content 마지막 업데이트 표시', () => {
  beforeEach(() => {
    (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(''));
    (useRouter as jest.Mock).mockReturnValue({ push: jest.fn(), replace: jest.fn() });
    (usePathname as jest.Mock).mockReturnValue('/main');
    (postList as jest.Mock).mockResolvedValue({ posts: [], nextCursor: null });
    (postSummary as jest.Mock).mockResolvedValue(null);
    (totalStats as jest.Mock).mockResolvedValue([]);
    (me as jest.Mock).mockResolvedValue({ username: 'tester' });
  });

  it('통계를 새로 고치는 버튼을 보여 주지 않는다', async () => {
    renderContent();

    expect(await screen.findByText('게시물이 없습니다')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '새로고침' })).not.toBeInTheDocument();
  });

  it('마지막 업데이트 시각이 없으면 기록 없음으로 표시한다', async () => {
    renderContent();

    expect(await screen.findByText('게시물이 없습니다')).toBeInTheDocument();
    expect(screen.getByText(/마지막 업데이트/)).toHaveTextContent('마지막 업데이트 : 기록 없음');
  });

  it('마지막 업데이트 시각이 있으면 한국 시각으로 표시한다', async () => {
    (postSummary as jest.Mock).mockResolvedValue({
      stats: { lastUpdatedDate: '2026-12-25T15:30:00Z' },
    });

    renderContent();

    expect(await screen.findByText(/2026-12-26/)).toHaveTextContent('마지막 업데이트 :');
  });
});
