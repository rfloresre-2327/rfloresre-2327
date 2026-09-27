import java.util.Scanner;

class Soldado {
    private String nombre;
    private int nivelVida;
    private String columna;
    private int fila;
    public Soldado(String nombre, String columna, int fila) {
        this.nombre = nombre;
        this.columna = columna;
        this.fila = fila;
        this.nivelVida = (int)(Math.random() * 5) + 1; 
    }

    public String toString() {
        return nombre + ", " + nivelVida + " => " + columna + fila;
    }
}

public class AplicacionEj1 {
    public static void main(String[] args) {
        Scanner scan = new Scanner(System.in);
        Soldado s1, s2;

        System.out.println("--- CREADO DE SOLDADO 1 ---");
        System.out.print("Ingrese nombre del Soldado 1: ");
        String nom1 = scan.nextLine();
        System.out.print("Ingrese columna (A-J): ");
        String col1 = scan.nextLine();
        System.out.print("Ingrese fila (1-10): ");
        int fil1 = scan.nextInt();
        scan.nextLine(); 

        System.out.println("\n--- CREADO DE SOLDADO 2 ---");
        System.out.print("Ingrese nombre del Soldado 2: ");
        String nom2 = scan.nextLine();
        System.out.print("Ingrese columna (A-J): ");
        String col2 = scan.nextLine();
        System.out.print("Ingrese fila (1-10): ");
        int fil2 = scan.nextInt();

        s1 = new Soldado(nom1, col1, fil1);
        s2 = new Soldado(nom2, col2, fil2);

        System.out.println("\n--- RESULTADOS ---");
        System.out.println(s1.toString());
        System.out.println(s2.toString());
        
        scan.close();
    }
}