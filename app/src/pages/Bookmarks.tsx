import { startReview } from '../actions'
import { TOPIC } from '../config/topics'
import { getQuestions } from '../content'
import { useStore } from '../storage/store'
import { Empty, LoadError, Skeleton, useAsync } from '../ui/base'
import { BookmarkButton, Explanation, Options, QuestionText } from '../ui/question'

const ORDER = [0, 1, 2, 3, 4]
export function Bookmarks() {
  const ids = useStore(s => s.bookmarks), { data, error, retry } = useAsync(() => getQuestions(ids), [ids.join()])
  return <div className="lesson stack s24">
    <div className="row between"><h1>Bookmark</h1>{ids.length > 0 && <button className="btn go" onClick={() => startReview(ids, 20, 'Latihan bookmark')}>Latihan dari bookmark</button>}</div>
    {!ids.length ? <div className="card"><Empty title="Belum ada soal tersimpan" text="Tekan ikon bookmark saat latihan untuk menyimpan soal yang ingin kamu buka lagi."><a className="btn go" href="#/latihan">Mulai latihan</a></Empty></div>
      : error ? <LoadError retry={retry} /> : !data ? <Skeleton h={240} />
        : <section className="card">{data.map(q => <details className={'acc ' + q.subject} key={q.id}><summary><span className="grow"><span className="chip">{TOPIC[q.topic].name}</span><br />{q.question.replace(/\*/g, '').slice(0, 90)}{q.question.length > 90 && '…'}</span></summary><div className="stack"><div className="row between"><span className="small mute">{q.subject}</span><BookmarkButton id={q.id} /></div><QuestionText q={q} /><Options q={q} order={ORDER} value={q.correctAnswer} reveal /><Explanation q={q} order={ORDER} value={q.correctAnswer} /></div></details>)}</section>}
  </div>
}
