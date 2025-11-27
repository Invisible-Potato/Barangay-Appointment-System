package com.barangay.service

import com.barangay.model.Appointment
import com.barangay.model.AppointmentStatus
import org.springframework.stereotype.Service
import java.util.concurrent.atomic.AtomicLong
import java.time.Year

@Service
class AppointmentService {
    private val appointments = mutableListOf<Appointment>()
    private val idCounter = AtomicLong(1)

    // Sort by newest first so the latest application appears at top
    fun getAllAppointments(): List<Appointment> = appointments.sortedByDescending { it.createdAt }

    fun getAppointmentById(id: Long): Appointment? = appointments.find { it.id == id }

    fun getAppointmentByReference(ref: String): Appointment? = appointments.find { it.referenceNumber == ref }

    fun createAppointment(appointment: Appointment): Appointment {
        val referenceNumber = generateReferenceNumber()
        val newAppointment = appointment.copy(
            id = idCounter.getAndIncrement(),
            referenceNumber = referenceNumber
        )
        appointments.add(newAppointment)
        return newAppointment
    }

    // 👇 FIXED: Removed the stray "f" and ensured notes are saved
    fun updateAppointmentStatus(id: Long, status: AppointmentStatus, notes: String?): Appointment? {
        val appointment = getAppointmentById(id)
        return appointment?.let {
            val updated = it.copy(
                status = status,
                notesUser = notes // This saves the note to the database (memory)
            )
            appointments.replaceAll { current -> if (current.id == id) updated else current }
            updated
        }
    }

    fun rescheduleAppointment(id: Long, newDate: String, newTime: String): Appointment? {
        val appointment = getAppointmentById(id)
        return appointment?.let {
            val updated = it.copy(
                preferredDate = newDate,
                preferredTime = newTime,
                status = AppointmentStatus.RESCHEDULED
            )
            appointments.replaceAll { current -> if (current.id == id) updated else current }
            updated
        }
    }

    fun deleteAppointment(id: Long): Boolean {
        return appointments.removeIf { it.id == id }
    }

    fun getAppointmentsByStatus(status: AppointmentStatus): List<Appointment> {
        return appointments.filter { it.status == status }
    }

    private fun generateReferenceNumber(): String {
        val year = Year.now().value
        val random = (1000..9999).random()
        return "BRGY$year$random"
    }
}