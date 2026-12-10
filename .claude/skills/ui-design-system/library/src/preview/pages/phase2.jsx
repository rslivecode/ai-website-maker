import { BlockFrame } from '../kit.jsx'
import { POSScreen, RestaurantMenu, ReservationForm, AttendanceSheet, ClassRoutine, RechargeFlow } from '../../blocks/apps.jsx'

const mk = (id, title, description, node, keywords) => ({ id, title, description, keywords, render: () => <BlockFrame><div className="bg-slate-50 p-4 sm:p-6">{node}</div></BlockFrame> })

export const storeSections = [
  mk('pos-screen', 'POS Screen', 'Product grid, live order, discount, cash/card payment with change calculation.', <POSScreen />, 'point of sale cashier billing checkout counter'),
  mk('restaurant-menu', 'Restaurant Menu & Order', 'Category tabs, veg filter, dish cards and a live order summary.', <RestaurantMenu />, 'food dishes cafe menu order'),
  mk('reservation', 'Table Reservation', 'Date, guests, time slots with unavailable states and validation.', <ReservationForm />, 'booking restaurant table slot'),
  mk('mobile-recharge', 'Mobile Recharge Flow', 'Number, plan and confirm steps with validation and a success state.', <RechargeFlow />, 'topup prepaid plan data pack telecom'),
]
export const dashSections = [
  mk('attendance-sheet', 'Attendance Sheet', 'Mark present, late or absent per student with live totals.', <AttendanceSheet />, 'school roll call student class present absent'),
  mk('class-routine', 'Class Routine', 'Weekly timetable with today highlighted and a details line.', <ClassRoutine />, 'timetable schedule school periods'),
]
