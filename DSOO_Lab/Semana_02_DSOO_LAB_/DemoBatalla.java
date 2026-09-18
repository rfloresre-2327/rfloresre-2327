import java.util.*;

public class DemoBatalla {
    public static void main(String[] args) {
        Nave[] misNaves = new Nave[10];
        Scanner sc = new Scanner(System.in);
        String nomb, col;
        int fil, punt;
        boolean est;

        for (int i = 0; i < misNaves.length; i++) {
            System.out.println("Nave " + (i + 1));
            System.out.print("Nombre: ");
            nomb = sc.next();
            System.out.print("Fila: ");
            fil = sc.nextInt();
            System.out.print("Columna: ");
            col = sc.next();
            System.out.print("Estado (true/false): ");
            est = sc.nextBoolean();
            System.out.print("Puntos: ");
            punt = sc.nextInt();

            misNaves[i] = new Nave(); 
            misNaves[i].setNombre(nomb);
            misNaves[i].setFila(fil);
            misNaves[i].setColumna(col);
            misNaves[i].setEstado(est);
            misNaves[i].setPuntos(punt);
        }

        System.out.println("\nNaves creadas:");
        mostrarNaves(misNaves);
        mostrarPorNombre(misNaves);
        mostrarPorPuntos(misNaves);
        
        Nave mayor = mostrarMayorPuntos(misNaves);
        if(mayor != null) {
            System.out.println("\nNave con mayor número de puntos: " + mayor.getNombre());
        }

        Nave[] navesDesordenadas = desordenarNaves(misNaves);
        System.out.println("\nNaves desordenadas aleatoriamente:");
        mostrarNaves(navesDesordenadas);
    }

    public static void mostrarNaves(Nave[] flota) {
        for (Nave n : flota) {
            System.out.println("Nave: " + n.getNombre() + " | Puntos: " + n.getPuntos() + " | Estado: " + n.getEstado());
        }
    }

    public static void mostrarPorNombre(Nave[] flota) {
        Scanner sc = new Scanner(System.in);
        System.out.print("\nIngrese el nombre de la nave a buscar: ");
        String buscado = sc.next();
        for (Nave n : flota) {
            if (n.getNombre().equalsIgnoreCase(buscado)) {
                System.out.println("Encontrada: " + n.getNombre() + " en Fila " + n.getFila() + ", Columna " + n.getColumna());
            }
        }
    }

    public static void mostrarPorPuntos(Nave[] flota) {
        Scanner sc = new Scanner(System.in);
        System.out.print("\nIngrese el número de puntos máximo a filtrar: ");
        int maxPuntos = sc.nextInt();
        for (Nave n : flota) {
            if (n.getPuntos() <= maxPuntos) {
                System.out.println("Nave: " + n.getNombre() + " | Puntos: " + n.getPuntos());
            }
        }
    }

    public static Nave mostrarMayorPuntos(Nave[] flota) {
        if (flota.length == 0) return null;
        Nave mayor = flota[0];
        for (int i = 1; i < flota.length; i++) {
            if (flota[i].getPuntos() > mayor.getPuntos()) {
                mayor = flota[i];
            }
        }
        return mayor;
    }

    public static Nave[] desordenarNaves(Nave[] flota) {
        Nave[] desordenado = new Nave[flota.length];
        System.arraycopy(flota, 0, desordenado, 0, flota.length);
        Random rnd = new Random();
        for (int i = desordenado.length - 1; i > 0; i--) {
            int index = rnd.nextInt(i + 1);
            Nave temp = desordenado[index];
            desordenado[index] = desordenado[i];
            desordenado[i] = temp;
        }
        return desordenado;
    }
}