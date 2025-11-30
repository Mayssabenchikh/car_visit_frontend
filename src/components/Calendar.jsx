import React, { useState } from 'react'
import Swal from 'sweetalert2'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { slotService } from '../services/slotService'
import './Calendar.css'

const Calendar = ({ slots, onDateClick, centerId, onSlotDeleted }) => {
  const [events, setEvents] = useState([])

  React.useEffect(() => {
    const calendarEvents = slots.map((slot) => ({
      id: slot.id.toString(),
      title: 'Available Slot',
      start: slot.date,
      backgroundColor: '#28a745',
      borderColor: '#28a745',
    }))
    setEvents(calendarEvents)
  }, [slots])

  const handleDateSelect = (selectInfo) => {
    if (centerId && onDateClick) {
      // Ouvrir le formulaire avec la date sélectionnée
      onDateClick(selectInfo.startStr)
      selectInfo.view.calendar.unselect() // Désélectionner la date
    }
  }

  const handleEventClick = async (clickInfo) => {
    const result = await Swal.fire({
      title: 'Delete Slot?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    })

    if (result.isConfirmed && centerId) {
        try {
          await slotService.delete(centerId, clickInfo.event.id)
          clickInfo.event.remove()
          if (onSlotDeleted) {
            onSlotDeleted()
          }
        Swal.fire('Deleted!', 'Slot has been deleted.', 'success')
        } catch (error) {
          console.error('Error deleting slot:', error)
        Swal.fire('Error!', 'Failed to delete slot.', 'error')
      }
    }
  }

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        weekends={true}
        events={events}
        select={handleDateSelect}
        eventClick={handleEventClick}
        locale="en"
      />
    </div>
  )
}

export default Calendar

