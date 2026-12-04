import type { TrialRoomModule } from '../../kit'
import { config } from './room.config'
import Project from './Project'
import quiz from './quiz'

const room: TrialRoomModule = { config, Project, quiz }
export default room
