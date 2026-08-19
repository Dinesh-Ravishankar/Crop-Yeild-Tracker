#include "modules/MenuController.h"

int main() {
    AgriTech::MenuController app("records.csv");
    app.run();
    return 0;
}
