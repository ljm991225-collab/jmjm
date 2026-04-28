import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  Banknote,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  ExternalLink,
  FileMusic,
  MapPin,
  Megaphone,
  Mic2,
  Music2,
  PlayCircle,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
  Video,
  WalletCards,
  X,
  type LucideIcon,
} from 'lucide-react'
import './App.css'

type Section = 'dashboard' | 'members' | 'schedule' | 'rooms' | 'songs' | 'archive' | 'finance' | 'notice'
type Attendance = 'confirmed' | 'pending' | 'absent'
type ModalMode = 'create' | 'edit'
type ModalState =
  | { kind: 'member'; mode: ModalMode; item?: Member }
  | { kind: 'schedule'; mode: ModalMode; item?: Schedule }
  | { kind: 'room'; mode: ModalMode; item?: Room }
  | { kind: 'song'; mode: ModalMode; item?: Song }
  | { kind: 'archive'; mode: ModalMode; item?: ArchiveVideo }
  | { kind: 'expense'; mode: ModalMode; item?: Expense }
  | { kind: 'notice'; mode: ModalMode; item?: Notice }
  | null

type Member = {
  id: number
  name: string
  role: string
  contact: string
  attendance: Attendance
}

type Schedule = {
  id: number
  title: string
  type: string
  date: string
  time: string
  place: string
}

type Room = {
  id: number
  name: string
  area: string
  date: string
  time: string
  cost: number
  status: string
}

type Song = {
  id: number
  title: string
  artist: string
  key: string
  bpm: number
  owner: string
  status: string
}

type ArchiveVideo = {
  id: number
  title: string
  date: string
  url: string
  song: string
  tags: string
  note: string
}

type Expense = {
  id: number
  title: string
  payer: string
  amount: number
  category: string
  settled: boolean
}

type Notice = {
  id: number
  title: string
  body: string
  pinned: boolean
}

const sections: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: '홈', icon: Music2 },
  { id: 'members', label: '멤버', icon: Users },
  { id: 'schedule', label: '일정', icon: CalendarDays },
  { id: 'rooms', label: '합주실', icon: MapPin },
  { id: 'songs', label: '곡', icon: FileMusic },
  { id: 'archive', label: '합주영상', icon: Video },
  { id: 'finance', label: '정산', icon: WalletCards },
  { id: 'notice', label: '공지', icon: Megaphone },
]

const attendanceOptions: { value: Attendance; label: string }[] = [
  { value: 'confirmed', label: '참석' },
  { value: 'pending', label: '대기' },
  { value: 'absent', label: '불참' },
]

const currency = new Intl.NumberFormat('ko-KR')

const initialMembers: Member[] = [
  { id: 1, name: '김하린', role: '보컬', contact: '010-2488-1991', attendance: 'confirmed' },
  { id: 2, name: '윤도현', role: '기타', contact: '010-5512-7420', attendance: 'confirmed' },
  { id: 3, name: '박민재', role: '베이스', contact: '010-3319-8801', attendance: 'pending' },
  { id: 4, name: '최서윤', role: '드럼', contact: '010-9081-5524', attendance: 'absent' },
]

const initialSchedules: Schedule[] = [
  { id: 1, title: '정기 합주', type: '합주', date: '2026-04-30', time: '19:30', place: '홍대 톤스튜디오 B룸' },
  { id: 2, title: '신촌 버스킹', type: '공연', date: '2026-05-04', time: '18:00', place: '신촌 스타광장' },
  { id: 3, title: 'EP 자켓 회의', type: '회의', date: '2026-05-07', time: '21:00', place: '온라인' },
]

const initialRooms: Room[] = [
  { id: 1, name: '톤스튜디오 B룸', area: '홍대', date: '2026-04-30', time: '19:00-22:00', cost: 90000, status: '예약 완료' },
  { id: 2, name: '뮤직팩토리 3룸', area: '합정', date: '2026-05-03', time: '14:00-17:00', cost: 75000, status: '확인 필요' },
]

const initialSongs: Song[] = [
  { id: 1, title: '밤의 항해', artist: '자작곡', key: 'E minor', bpm: 126, owner: '윤도현', status: '편곡 중' },
  { id: 2, title: 'Last Train', artist: 'Cover', key: 'A', bpm: 142, owner: '김하린', status: '연습 필요' },
  { id: 3, title: '파도 위로', artist: '자작곡', key: 'D', bpm: 96, owner: '박민재', status: '공연 가능' },
]

const initialArchiveVideos: ArchiveVideo[] = [
  {
    id: 1,
    title: '4월 정기 합주 풀캠',
    date: '2026-04-18',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    song: '밤의 항해',
    tags: '풀캠, 합주, 편곡체크',
    note: '2절 전환부 드럼 필인과 보컬 모니터 밸런스를 다음 합주에서 확인',
  },
]

const initialExpenses: Expense[] = [
  { id: 1, title: '4월 합주실', payer: '박민재', amount: 90000, category: '공간', settled: false },
  { id: 2, title: '포스터 출력', payer: '김하린', amount: 22000, category: '홍보', settled: true },
  { id: 3, title: '케이블 구매', payer: '최서윤', amount: 36000, category: '장비', settled: false },
]

const initialNotices: Notice[] = [
  { id: 1, title: '공연 세트리스트 확정', body: '신촌 버스킹은 밤의 항해, Last Train, 파도 위로 순서로 진행합니다.', pinned: true },
  { id: 2, title: '합주 10분 전 도착', body: '튜닝과 라인 체크 시간을 확보하기 위해 19시 20분까지 모여주세요.', pinned: false },
]

function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = window.localStorage.getItem(key)
    if (!saved) return initialValue
    try {
      return JSON.parse(saved) as T
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

function nextId() {
  return Date.now() + Math.floor(Math.random() * 1000)
}

function getYouTubeEmbedUrl(url: string) {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace('/', '')}`
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
      if (parsed.pathname.startsWith('/shorts/')) return `https://www.youtube.com/embed/${parsed.pathname.split('/')[2]}`
    }
  } catch {
    return ''
  }
  return ''
}

function App() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalState>(null)
  const [members, setMembers] = useStoredState<Member[]>('bandops.members', initialMembers)
  const [schedules, setSchedules] = useStoredState<Schedule[]>('bandops.schedules', initialSchedules)
  const [rooms, setRooms] = useStoredState<Room[]>('bandops.rooms', initialRooms)
  const [songs, setSongs] = useStoredState<Song[]>('bandops.songs', initialSongs)
  const [archiveVideos, setArchiveVideos] = useStoredState<ArchiveVideo[]>('bandops.archiveVideos', initialArchiveVideos)
  const [expenses, setExpenses] = useStoredState<Expense[]>('bandops.expenses', initialExpenses)
  const [notices, setNotices] = useStoredState<Notice[]>('bandops.notices', initialNotices)

  const nextSchedule = [...schedules].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0]
  const confirmedCount = members.filter((member) => member.attendance === 'confirmed').length
  const unsettledTotal = expenses
    .filter((expense) => !expense.settled)
    .reduce((sum, expense) => sum + expense.amount, 0)
  const archiveQuery = query.trim().toLowerCase()
  const filteredSongs = useMemo(() => {
    const lowered = query.trim().toLowerCase()
    if (!lowered) return songs
    return songs.filter((song) =>
      [song.title, song.artist, song.owner, song.status].some((value) => value.toLowerCase().includes(lowered)),
    )
  }, [query, songs])
  const filteredArchiveVideos = useMemo(() => {
    if (!archiveQuery) return archiveVideos
    return archiveVideos.filter((videoItem) =>
      [videoItem.title, videoItem.song, videoItem.tags, videoItem.note].some((value) =>
        value.toLowerCase().includes(archiveQuery),
      ),
    )
  }, [archiveQuery, archiveVideos])

  const saveMember = (member: Member) => upsert(member, setMembers)
  const saveSchedule = (schedule: Schedule) => upsert(schedule, setSchedules)
  const saveRoom = (room: Room) => upsert(room, setRooms)
  const saveSong = (song: Song) => upsert(song, setSongs)
  const saveArchiveVideo = (videoItem: ArchiveVideo) => upsert(videoItem, setArchiveVideos)
  const saveExpense = (expense: Expense) => upsert(expense, setExpenses)
  const saveNotice = (notice: Notice) => upsert(notice, setNotices)

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="밴드 관리 메뉴">
        <div className="brand-block">
          <div className="brand-mark">
            <Mic2 size={22} />
          </div>
          <div>
            <p className="eyebrow">BandOps</p>
            <h1>밴드 관리 플랫폼</h1>
          </div>
        </div>

        <nav className="nav-list">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <button
                key={section.id}
                className={`nav-button ${activeSection === section.id ? 'active' : ''}`}
                type="button"
                onClick={() => setActiveSection(section.id)}
                title={section.label}
              >
                <Icon size={18} />
                <span>{section.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <ShieldCheck size={18} />
          <span>입력한 데이터는 이 브라우저에 저장됩니다</span>
        </div>
      </aside>

      <section className={`workspace ${activeSection === 'dashboard' ? 'dashboard-mode' : 'section-mode'}`}>
        <header className="topbar">
          <div>
            <p className="eyebrow">운영 보드</p>
            <h2>오늘 밴드가 챙겨야 할 것들</h2>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="곡, 영상, 담당자, 상태 검색"
              />
            </label>
            <button className="icon-button" type="button" title="필터">
              <SlidersHorizontal size={18} />
            </button>
            <button className="icon-button" type="button" title="설정">
              <Settings size={18} />
            </button>
          </div>
        </header>

        <section className="hero-band">
          <div>
            <p className="eyebrow">Next up</p>
            <h2>{nextSchedule?.title ?? '등록된 일정이 없습니다'}</h2>
            <p>
              {nextSchedule
                ? `${nextSchedule.date} ${nextSchedule.time} · ${nextSchedule.place}`
                : '새 일정을 추가해 밴드 캘린더를 시작하세요.'}
            </p>
          </div>
          <div className="hero-actions">
            <button type="button" onClick={() => setModal({ kind: 'schedule', mode: 'create' })}>
              <Plus size={17} />
              일정 추가
            </button>
            <button type="button">
              <Bell size={17} />
              리마인드
            </button>
          </div>
        </section>

        <section className="metric-grid" aria-label="운영 요약">
          <Metric icon={Users} label="참석 확정" value={`${confirmedCount}/${members.length}`} tone="green" />
          <Metric icon={CalendarDays} label="다가오는 일정" value={`${schedules.length}개`} tone="blue" />
          <Metric icon={Video} label="아카이브 영상" value={`${archiveVideos.length}개`} tone="purple" />
          <Metric icon={Banknote} label="미정산" value={`${currency.format(unsettledTotal)}원`} tone="orange" />
        </section>

        {activeSection === 'dashboard' && (
          <div className="dashboard-grid">
            <Panel title="오늘의 체크리스트">
              <ChecklistItem checked={schedules.length > 0} label="다가오는 일정 등록" />
              <ChecklistItem checked={rooms.some((room) => room.status === '예약 완료')} label="합주실 예약 확인" />
              <ChecklistItem checked={archiveVideos.length > 0} label="합주영상 아카이브 정리" />
              <ChecklistItem checked={expenses.every((expense) => expense.settled)} label="정산 완료" />
            </Panel>
            <Panel title="최근 공지">
              {notices.slice(0, 2).map((notice) => (
                <article className="notice-row" key={notice.id}>
                  <span>{notice.pinned ? '고정' : '일반'}</span>
                  <div>
                    <strong>{notice.title}</strong>
                    <p>{notice.body}</p>
                  </div>
                </article>
              ))}
            </Panel>
            <Panel title="최근 합주영상">
              <div className="mini-video-list">
                {archiveVideos.slice(0, 3).map((videoItem) => (
                  <article className="mini-video-row" key={videoItem.id}>
                    <PlayCircle size={18} />
                    <div>
                      <strong>{videoItem.title}</strong>
                      <p>{videoItem.date} · {videoItem.song || '곡 미지정'}</p>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
            <Panel title="다가오는 일정">
              {schedules.map((schedule) => (
                <TimelineItem key={schedule.id} schedule={schedule} />
              ))}
            </Panel>
          </div>
        )}

        {activeSection === 'members' && (
          <Panel title="멤버 관리" action="멤버 추가" onAction={() => setModal({ kind: 'member', mode: 'create' })}>
            <div className="table-list">
              {members.map((member) => (
                <article className="member-row" key={member.id}>
                  <div className="avatar">{member.name.slice(0, 1)}</div>
                  <div>
                    <strong>{member.name}</strong>
                    <p>{member.role} · {member.contact}</p>
                  </div>
                  <select
                    className={`select-pill ${member.attendance}`}
                    value={member.attendance}
                    aria-label={`${member.name} 참석 상태`}
                    onChange={(event) => saveMember({ ...member, attendance: event.target.value as Attendance })}
                  >
                    {attendanceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <RowActions
                    onEdit={() => setModal({ kind: 'member', mode: 'edit', item: member })}
                    onDelete={() => setMembers((prev) => prev.filter((item) => item.id !== member.id))}
                  />
                </article>
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'schedule' && (
          <Panel title="일정 및 공연 관리" action="일정 추가" onAction={() => setModal({ kind: 'schedule', mode: 'create' })}>
            <div className="timeline">
              {schedules.map((schedule) => (
                <TimelineItem
                  key={schedule.id}
                  schedule={schedule}
                  actions={
                    <RowActions
                      onEdit={() => setModal({ kind: 'schedule', mode: 'edit', item: schedule })}
                      onDelete={() => setSchedules((prev) => prev.filter((item) => item.id !== schedule.id))}
                    />
                  }
                />
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'rooms' && (
          <Panel title="합주실 예약" action="예약 추가" onAction={() => setModal({ kind: 'room', mode: 'create' })}>
            <div className="card-grid">
              {rooms.map((room) => (
                <article className="data-card" key={room.id}>
                  <div className="card-topline">
                    <span className="pill blue">{room.status}</span>
                    <RowActions
                      onEdit={() => setModal({ kind: 'room', mode: 'edit', item: room })}
                      onDelete={() => setRooms((prev) => prev.filter((item) => item.id !== room.id))}
                    />
                  </div>
                  <h3>{room.name}</h3>
                  <p>{room.area} · {room.date}</p>
                  <strong>{room.time}</strong>
                  <small>{currency.format(room.cost)}원</small>
                </article>
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'songs' && (
          <Panel title="곡 리스트" action="곡 추가" onAction={() => setModal({ kind: 'song', mode: 'create' })}>
            <div className="song-list">
              {filteredSongs.map((song) => (
                <article className="song-row" key={song.id}>
                  <div className="song-icon">
                    <Music2 size={18} />
                  </div>
                  <div>
                    <strong>{song.title}</strong>
                    <p>{song.artist} · {song.key} · {song.bpm} BPM · 담당 {song.owner}</p>
                  </div>
                  <span className="pill purple">{song.status}</span>
                  <RowActions
                    onEdit={() => setModal({ kind: 'song', mode: 'edit', item: song })}
                    onDelete={() => setSongs((prev) => prev.filter((item) => item.id !== song.id))}
                  />
                </article>
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'archive' && (
          <Panel title="합주영상 아카이브" action="영상 추가" onAction={() => setModal({ kind: 'archive', mode: 'create' })}>
            <div className="archive-grid">
              {filteredArchiveVideos.map((videoItem) => (
                <ArchiveCard
                  key={videoItem.id}
                  videoItem={videoItem}
                  onEdit={() => setModal({ kind: 'archive', mode: 'edit', item: videoItem })}
                  onDelete={() => setArchiveVideos((prev) => prev.filter((item) => item.id !== videoItem.id))}
                />
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'finance' && (
          <Panel title="정산 관리" action="지출 추가" onAction={() => setModal({ kind: 'expense', mode: 'create' })}>
            <div className="table-list">
              {expenses.map((expense) => (
                <article className="expense-row" key={expense.id}>
                  <div>
                    <strong>{expense.title}</strong>
                    <p>{expense.category} · 결제 {expense.payer}</p>
                  </div>
                  <strong>{currency.format(expense.amount)}원</strong>
                  <button
                    type="button"
                    className={`pill-button ${expense.settled ? 'confirmed' : 'pending'}`}
                    onClick={() => saveExpense({ ...expense, settled: !expense.settled })}
                  >
                    {expense.settled ? '완료' : '요청'}
                  </button>
                  <RowActions
                    onEdit={() => setModal({ kind: 'expense', mode: 'edit', item: expense })}
                    onDelete={() => setExpenses((prev) => prev.filter((item) => item.id !== expense.id))}
                  />
                </article>
              ))}
            </div>
          </Panel>
        )}

        {activeSection === 'notice' && (
          <Panel title="공지" action="공지 추가" onAction={() => setModal({ kind: 'notice', mode: 'create' })}>
            <div className="notice-list">
              {notices.map((notice) => (
                <article className="notice-card" key={notice.id}>
                  <div className="card-topline">
                    <span className="pill orange">{notice.pinned ? '상단 고정' : '공지'}</span>
                    <RowActions
                      onEdit={() => setModal({ kind: 'notice', mode: 'edit', item: notice })}
                      onDelete={() => setNotices((prev) => prev.filter((item) => item.id !== notice.id))}
                    />
                  </div>
                  <h3>{notice.title}</h3>
                  <p>{notice.body}</p>
                </article>
              ))}
            </div>
          </Panel>
        )}
      </section>

      {modal?.kind === 'member' && (
        <MemberForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveMember(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'schedule' && (
        <ScheduleForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveSchedule(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'room' && (
        <RoomForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveRoom(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'song' && (
        <SongForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveSong(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'archive' && (
        <ArchiveForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveArchiveVideo(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'expense' && (
        <ExpenseForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveExpense(item)
            setModal(null)
          }}
        />
      )}
      {modal?.kind === 'notice' && (
        <NoticeForm
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(item) => {
            saveNotice(item)
            setModal(null)
          }}
        />
      )}
    </main>
  )
}

function upsert<T extends { id: number }>(item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) {
  setter((prev) => {
    const exists = prev.some((entry) => entry.id === item.id)
    if (exists) return prev.map((entry) => (entry.id === item.id ? item : entry))
    return [...prev, item]
  })
}

function Metric({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  return (
    <article className={`metric-card ${tone}`}>
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

function Panel({
  title,
  action,
  children,
  onAction,
}: {
  title: string
  action?: string
  children: ReactNode
  onAction?: () => void
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
        {action && (
          <button type="button" onClick={onAction}>
            <Plus size={16} />
            {action}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="row-actions">
      <button type="button" onClick={onEdit} title="수정">
        <Edit3 size={16} />
      </button>
      <button type="button" onClick={onDelete} title="삭제">
        <Trash2 size={16} />
      </button>
    </div>
  )
}

function ChecklistItem({ checked, label }: { checked: boolean; label: string }) {
  return (
    <div className={`check-row ${checked ? 'done' : ''}`}>
      <CheckCircle2 size={18} />
      <span>{label}</span>
    </div>
  )
}

function TimelineItem({ schedule, actions }: { schedule: Schedule; actions?: ReactNode }) {
  return (
    <article className="timeline-item">
      <div className="date-badge">
        <span>{schedule.date.slice(5, 7)}</span>
        <strong>{schedule.date.slice(8, 10)}</strong>
      </div>
      <div>
        <span className="pill green">{schedule.type}</span>
        <h3>{schedule.title}</h3>
        <p>
          <Clock3 size={14} />
          {schedule.time}
          <MapPin size={14} />
          {schedule.place}
        </p>
      </div>
      {actions}
    </article>
  )
}

function ArchiveCard({
  videoItem,
  onEdit,
  onDelete,
}: {
  videoItem: ArchiveVideo
  onEdit: () => void
  onDelete: () => void
}) {
  const embedUrl = getYouTubeEmbedUrl(videoItem.url)
  const tagList = videoItem.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)

  return (
    <article className="archive-card">
      <div className="video-frame">
        {embedUrl ? (
          <iframe
            title={videoItem.title}
            src={embedUrl}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="video-placeholder">
            <PlayCircle size={34} />
            <span>영상 링크 등록됨</span>
          </div>
        )}
      </div>
      <div className="archive-body">
        <div className="card-topline">
          <span className="pill purple">{videoItem.date}</span>
          <RowActions onEdit={onEdit} onDelete={onDelete} />
        </div>
        <h3>{videoItem.title}</h3>
        <p>{videoItem.song || '곡 미지정'}</p>
        <p>{videoItem.note}</p>
        <div className="tag-strip">
          {tagList.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        {videoItem.url && (
          <a className="video-link" href={videoItem.url} target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            원본 열기
          </a>
        )}
      </div>
    </article>
  )
}

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <section className="modal-card">
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button type="button" onClick={onClose} title="닫기">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`form-field ${wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}

function FormActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="form-actions">
      <button type="button" className="secondary-action" onClick={onClose}>
        취소
      </button>
      <button type="submit" className="primary-action">
        저장
      </button>
    </div>
  )
}

function MemberForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Member
  onClose: () => void
  onSave: (item: Member) => void
}) {
  const [draft, setDraft] = useState<Member>(
    item ?? { id: nextId(), name: '', role: '', contact: '', attendance: 'pending' },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <ModalFrame title={mode === 'create' ? '멤버 추가' : '멤버 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="이름">
          <input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </Field>
        <Field label="포지션">
          <input required value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} />
        </Field>
        <Field label="연락처">
          <input value={draft.contact} onChange={(event) => setDraft({ ...draft, contact: event.target.value })} />
        </Field>
        <Field label="참석 상태">
          <select
            value={draft.attendance}
            onChange={(event) => setDraft({ ...draft, attendance: event.target.value as Attendance })}
          >
            {attendanceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function ScheduleForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Schedule
  onClose: () => void
  onSave: (item: Schedule) => void
}) {
  const [draft, setDraft] = useState<Schedule>(
    item ?? { id: nextId(), title: '', type: '합주', date: '2026-05-01', time: '19:00', place: '' },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <ModalFrame title={mode === 'create' ? '일정 추가' : '일정 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="제목">
          <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </Field>
        <Field label="구분">
          <input required value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })} />
        </Field>
        <Field label="날짜">
          <input required type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} />
        </Field>
        <Field label="시간">
          <input required type="time" value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} />
        </Field>
        <Field label="장소" wide>
          <input required value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} />
        </Field>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function RoomForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Room
  onClose: () => void
  onSave: (item: Room) => void
}) {
  const [draft, setDraft] = useState<Room>(
    item ?? { id: nextId(), name: '', area: '', date: '2026-05-01', time: '', cost: 0, status: '문의 중' },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({ ...draft, cost: Number(draft.cost) || 0 })
  }

  return (
    <ModalFrame title={mode === 'create' ? '합주실 예약 추가' : '합주실 예약 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="합주실명">
          <input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </Field>
        <Field label="지역">
          <input required value={draft.area} onChange={(event) => setDraft({ ...draft, area: event.target.value })} />
        </Field>
        <Field label="날짜">
          <input required type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} />
        </Field>
        <Field label="시간">
          <input required value={draft.time} placeholder="19:00-22:00" onChange={(event) => setDraft({ ...draft, time: event.target.value })} />
        </Field>
        <Field label="비용">
          <input type="number" min="0" value={draft.cost} onChange={(event) => setDraft({ ...draft, cost: Number(event.target.value) })} />
        </Field>
        <Field label="상태">
          <input value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} />
        </Field>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function SongForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Song
  onClose: () => void
  onSave: (item: Song) => void
}) {
  const [draft, setDraft] = useState<Song>(
    item ?? { id: nextId(), title: '', artist: '', key: '', bpm: 120, owner: '', status: '선곡' },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({ ...draft, bpm: Number(draft.bpm) || 0 })
  }

  return (
    <ModalFrame title={mode === 'create' ? '곡 추가' : '곡 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="곡명">
          <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </Field>
        <Field label="아티스트">
          <input required value={draft.artist} onChange={(event) => setDraft({ ...draft, artist: event.target.value })} />
        </Field>
        <Field label="키">
          <input value={draft.key} onChange={(event) => setDraft({ ...draft, key: event.target.value })} />
        </Field>
        <Field label="BPM">
          <input type="number" min="1" value={draft.bpm} onChange={(event) => setDraft({ ...draft, bpm: Number(event.target.value) })} />
        </Field>
        <Field label="담당자">
          <input value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} />
        </Field>
        <Field label="상태">
          <input value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} />
        </Field>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function ArchiveForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: ArchiveVideo
  onClose: () => void
  onSave: (item: ArchiveVideo) => void
}) {
  const [draft, setDraft] = useState<ArchiveVideo>(
    item ?? { id: nextId(), title: '', date: '2026-05-01', url: '', song: '', tags: '', note: '' },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <ModalFrame title={mode === 'create' ? '합주영상 추가' : '합주영상 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="영상 제목">
          <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </Field>
        <Field label="촬영 날짜">
          <input required type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} />
        </Field>
        <Field label="영상 링크" wide>
          <input
            required
            type="url"
            placeholder="YouTube, Google Drive, Dropbox 등 공유 링크"
            value={draft.url}
            onChange={(event) => setDraft({ ...draft, url: event.target.value })}
          />
        </Field>
        <Field label="관련 곡">
          <input value={draft.song} onChange={(event) => setDraft({ ...draft, song: event.target.value })} />
        </Field>
        <Field label="태그">
          <input
            placeholder="풀캠, 드럼, 보컬체크"
            value={draft.tags}
            onChange={(event) => setDraft({ ...draft, tags: event.target.value })}
          />
        </Field>
        <Field label="메모" wide>
          <textarea rows={4} value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
        </Field>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function ExpenseForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Expense
  onClose: () => void
  onSave: (item: Expense) => void
}) {
  const [draft, setDraft] = useState<Expense>(
    item ?? { id: nextId(), title: '', payer: '', amount: 0, category: '', settled: false },
  )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({ ...draft, amount: Number(draft.amount) || 0 })
  }

  return (
    <ModalFrame title={mode === 'create' ? '지출 추가' : '지출 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="항목">
          <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </Field>
        <Field label="결제자">
          <input required value={draft.payer} onChange={(event) => setDraft({ ...draft, payer: event.target.value })} />
        </Field>
        <Field label="금액">
          <input type="number" min="0" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: Number(event.target.value) })} />
        </Field>
        <Field label="분류">
          <input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} />
        </Field>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={draft.settled}
            onChange={(event) => setDraft({ ...draft, settled: event.target.checked })}
          />
          정산 완료
        </label>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

function NoticeForm({
  mode,
  item,
  onClose,
  onSave,
}: {
  mode: ModalMode
  item?: Notice
  onClose: () => void
  onSave: (item: Notice) => void
}) {
  const [draft, setDraft] = useState<Notice>(item ?? { id: nextId(), title: '', body: '', pinned: false })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <ModalFrame title={mode === 'create' ? '공지 추가' : '공지 수정'} onClose={onClose}>
      <form className="entity-form" onSubmit={submit}>
        <Field label="제목" wide>
          <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </Field>
        <Field label="내용" wide>
          <textarea required rows={5} value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
        </Field>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={draft.pinned}
            onChange={(event) => setDraft({ ...draft, pinned: event.target.checked })}
          />
          상단 고정
        </label>
        <FormActions onClose={onClose} />
      </form>
    </ModalFrame>
  )
}

export default App
