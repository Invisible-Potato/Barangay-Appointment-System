package com.barangay

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class BarangayApplication

fun main(args: Array<String>) {
    runApplication<BarangayApplication>(*args)
}