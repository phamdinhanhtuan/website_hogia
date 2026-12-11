'use client';

import Link from 'next/link';
import { ChevronRight, ServerOff } from 'lucide-react';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { EmptyState } from '@/components/feedback/state-panels';
import { useSession } from '@/features/auth/use-session';
import { screensFor } from '@/features/navigation/screens';
import { TaskCard } from '@/features/navigation/task-card';
import { formatDate } from '@/lib/format';
import { roleLabel } from '@/lib/roles';
import { tasksFor } from '@/features/navigation/derive-tasks';
import { DEMO_TODAY, useDemoDb } from '@/mocks/demo-db';

/** Trang chủ Tablet: chức năng theo vai trò (DOCX §8) + hàng việc đang chờ. */
export default function TabletHome() {
  const { user, mode } = useSession();
  const db = useDemoDb();
  if (!user) return null;
  const screens = screensFor('tablet', user.roles);
  const tasks = mode === 'mock' ? tasksFor(db, user.roles) : [];

  return (
    <TabletScreen title="Việc của tôi">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
        <p className="text-text-muted">
          Xin chào <strong className="text-text">{user.fullName}</strong> · {roleLabel(user.roles)}
          {mode === 'mock' && <> · Ngày dữ liệu demo {formatDate(DEMO_TODAY)}</>}
        </p>

        <section aria-labelledby="sec-functions">
          <h2 id="sec-functions" className="mb-3 text-h2">
            Chức năng
          </h2>
          <ul className="grid grid-cols-1 gap-4 min-[720px]:grid-cols-2">
            {screens.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.slug}>
                  <Link
                    href={`/tablet/${s.slug}`}
                    className="flex min-h-[112px] items-center gap-4 rounded-lg border border-border bg-surface p-5 shadow-card hover:border-primary-500 active:scale-[0.99]"
                  >
                    <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                      <Icon aria-hidden className="size-7" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{s.title}</span>
                      <span className="mt-1 block text-caption text-text-muted">
                        {s.code} · {s.wbs} · {mode === 'mock' ? `demo chạy được · API thật ${s.phase}` : `triển khai ${s.phase}`}
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-6 shrink-0 text-text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="sec-tasks">
          <h2 id="sec-tasks" className="mb-3 text-h2">
            Việc đang chờ {tasks.length > 0 && <span className="text-text-muted">({tasks.length})</span>}
          </h2>
          {mode === 'api' ? (
            <EmptyState
              icon={ServerOff}
              title="Chưa có API hàng việc"
              description="Backend mới có đăng nhập/đăng xuất. Hàng việc theo vai trò sẽ nối API thật ở GĐ3–GĐ5."
            />
          ) : tasks.length === 0 ? (
            <EmptyState title="Không có việc đang chờ" description="Việc mới sẽ hiện ở đây khi có phiếu/lô cần xử lý." />
          ) : (
            <ul className="flex flex-col gap-3">
              {tasks.map((t) => (
                <TaskCard key={t.id} task={t} href={`/tablet/${t.screen}`} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </TabletScreen>
  );
}
