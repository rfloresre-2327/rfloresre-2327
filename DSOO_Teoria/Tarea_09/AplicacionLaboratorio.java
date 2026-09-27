class Raton {
    private double peso;
    private int edad; 
    private double tasaCrecimiento; 

    public Raton(double tasaCrecimiento) {
        this.peso = 1.0; 
        this.edad = 0;   
        this.tasaCrecimiento = tasaCrecimiento;
    }

    public void crecer() {
        this.edad++;
        this.peso = this.peso + (0.1 * this.tasaCrecimiento * this.edad);
    }

    public void mostrarDatos() {
        System.out.println("Edad del ratón: " + edad + " días | Peso actual: " + String.format("%.2f", peso) + " gramos");
    }
}

public class AplicacionLaboratorio {
    public static void main(String[] args) {
        Raton raton1 = new Raton(2.0);
        Raton raton2 = new Raton(3.5);

        System.out.println("--- Crecimiento del Ratón 1 ---");
        raton1.mostrarDatos();
        raton1.crecer(); // Día 1
        raton1.mostrarDatos();
        raton1.crecer(); // Día 2
        raton1.mostrarDatos();

        System.out.println("\n--- Crecimiento del Ratón 2 ---");
        raton2.mostrarDatos();
        raton2.crecer(); // Día 1
        raton2.mostrarDatos();
        raton2.crecer(); // Día 2
        raton2.crecer(); // Día 3
        raton2.mostrarDatos();
    }
}