#ifndef MENU_CONTROLLER_H
#define MENU_CONTROLLER_H

#include "DataPersistence.h"

namespace AgriTech {

    class MenuController {
    private:
        DataPersistence db;
        
        void clearScreen();
        void displayHeader();
        void addRecordFlow();
        void editRecordFlow();
        void viewAllRecordsFlow();
        void viewAnalyticsFlow();
        void portfolioPlannerFlow();
        void deleteRecordFlow();
        void dataHealthFlow();

    public:
        MenuController(const std::string& dbFile = "records.csv");
        void run(); // Main loop
    };

}

#endif // MENU_CONTROLLER_H
