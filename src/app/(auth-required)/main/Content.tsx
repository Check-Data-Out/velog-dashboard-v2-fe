'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import { Section } from '@/app/components/Section';
import { Summary } from '@/app/components/Summary';
import { useSearchParam } from '@/hooks/useSearchParam';
import { postList, postSummary, totalStats } from '@/lib/apis/dashboard.request';
import { me } from '@/lib/apis/user.request';
import { queryKeys } from '@/lib/constants/queryKeys.constant';
import { SORT_TYPE } from '@/lib/constants/searchParams.constant';
import { SortKey, SortValue } from '@/lib/types/searchParams.type';
import { convertDateToKST } from '@/lib/utils/datetime.util';
import { getYesterdayValue } from '@/lib/utils/stats.util';
import { Check } from '@/shared/Check';
import { Dropdown } from '@/shared/Dropdown';
import { EmptyState } from '@/shared/EmptyState';

const sorts: Array<[SortKey, SortValue]> = Object.entries(SORT_TYPE) as Array<[SortKey, SortValue]>;

export const Content = () => {
  const [searchParams, setSearchParams] = useSearchParam<{
    asc: 'true' | 'false';
    sort: SortValue;
  }>();

  const { ref, inView } = useInView();

  const ascBool = searchParams.asc === 'true';
  const {
    data: posts,
    fetchNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: queryKeys.posts({ asc: ascBool, sort: searchParams.sort || '' }),
    queryFn: async ({ pageParam = '' }) =>
      await postList({ asc: ascBool, sort: searchParams.sort || '' }, pageParam),
    getNextPageParam: (lastPage) => lastPage?.nextCursor,
    getPreviousPageParam: () => '',
    initialPageParam: '',
  });

  const { data: summaries } = useQuery({
    queryKey: queryKeys.summary(),
    queryFn: postSummary,
  });

  const { data: yesterdayPostCount } = useQuery({
    queryKey: queryKeys.totalStats('post'),
    queryFn: async () => totalStats('post'),
    select: getYesterdayValue,
  });

  const { data: user } = useQuery({
    queryKey: queryKeys.me(),
    queryFn: me,
    staleTime: Infinity,
  });

  useEffect(() => {
    const pages = posts?.pages;
    if (!pages?.length || !inView) return;

    const hasNextCursor = pages[pages.length - 1].nextCursor !== null;
    if (!hasNextCursor) return;

    fetchNextPage();
  }, [inView]);

  const joinedPosts = useMemo(() => posts?.pages.flatMap((i) => i.posts) || [], [posts]);

  const isEmpty = !isLoading && (!joinedPosts || joinedPosts.length === 0);

  return (
    <div className="flex w-full h-full gap-[30px] max-MBI:flex-col max-TBL:gap-[20px] overflow-hidden">
      {summaries && <Summary {...summaries} yesterdayPostCount={yesterdayPostCount} />}

      <div className="w-full flex flex-col gap-[30px] overflow-auto max-TBL:gap-[20px]">
        <div className="flex h-fit flex-col items-center p-[20px] bg-BG-SUB gap-5 rounded-[4px]">
          <div className="w-full flex items-center justify-between flex-wrap max-MBI:justify-center max-MBI:gap-4">
            <div className="flex items-center gap-3 max-MBI:hidden">
              <span className="text-TEXT-ALT text-SUBTITLE-4 max-TBL:text-SUBTITLE-5">
                마지막 업데이트 :{' '}
                {convertDateToKST(summaries?.stats?.lastUpdatedDate)?.iso || '기록 없음'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Check
                onChange={() => {
                  setSearchParams({
                    asc: searchParams.asc === 'true' ? 'false' : 'true',
                  });
                }}
                checked={searchParams.asc === 'true'}
                label="오름차순"
              />
              <Dropdown
                defaultValue={
                  sorts.find((i) => i[1] === searchParams.sort) ?? SORT_TYPE['작성일순']
                }
                options={sorts}
                onChange={(data) => setSearchParams({ sort: data as SortValue })}
              />
            </div>
          </div>
        </div>
        <div className="w-full h-full flex flex-col gap-[30px] relative max-TBL:gap-[20px] overflow-auto">
          {isEmpty ? (
            <EmptyState
              title="게시물이 없습니다"
              description="아직 작성된 게시물이 없습니다. 첫 번째 게시물을 작성해보세요!"
              icon="📝"
            />
          ) : (
            joinedPosts?.map((item, index, array) => (
              <Section
                key={item?.id ?? index}
                ref={index === array.length - 1 ? ref : undefined}
                username={user?.username ?? ''}
                {...item}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
