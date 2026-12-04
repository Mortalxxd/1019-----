import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/ds'
import Icon from '../../icons'
import { DataEmpty, DataPageHead, SectionCard } from '../ui'

export default function PlaceholderPage({
  title,
  prototype,
  points,
}: {
  title: string
  prototype: string
  points: string[]
}) {
  return (
    <div className="content db-content">
      <DataPageHead title={title} description="本模块按批次还原，当前批次先交付数据工作台、数据源管理与数据集成。" />

      <SectionCard title="还原进度">
        <DataEmpty
          title="界面将在下一批还原"
          description={`对照原型 data/${prototype}.html 逐项还原；下面是这一模块已有的原型范围。`}
          action={<Link className={buttonClass({ variant: 'secondary', size: 'small' })} to="/data">返回数据工作台</Link>}
        />
        <ul className="db-plan">
          {points.map((point) => (
            <li key={point}><Icon name="check" size={14} />{point}</li>
          ))}
        </ul>
      </SectionCard>
    </div>
  )
}
