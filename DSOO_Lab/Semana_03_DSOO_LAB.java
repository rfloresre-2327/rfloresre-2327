import java.util.Scanner;

public class Actividad2 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Soldado[] escuadron = new Soldado[5];

        for (int i = 0; i < escuadron.length; i++) {
            escuadron[i] = new Soldado();
            System.out.print("Ingrese nombre del soldado " + (i + 1) + ": ");
            escuadron[i].setNombre(sc.next());
            System.out.print("Ingrese nivel de vida del soldado " + (i + 1) + ": ");
            escuadron[i].setNivelVida(sc.nextInt());
        }

        System.out.println("\n--- Datos de los Soldados ---");
        for (Soldado s : escuadron) {
            System.out.println("Nombre: " + s.getNombre() + " | Nivel de Vida: " + s.getNivelVida());
        }
    }
}