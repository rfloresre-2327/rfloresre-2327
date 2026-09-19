import java.util.*;

public class DemoBatalla {
    public static void main(String[] args) {
        Nave[] misNaves = new Nave[8];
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
            System.out.print("Estado: ");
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
        
        System.out.println("\nMostrar por nombre:");
        mostrarPorNombre(misNaves);
        
        System.out.println("\nMostrar por puntos:");
        mostrarPorPuntos(misNaves);
        
        System.out.println("\nNave con mayor número de puntos:\n" + mostrarMayorPuntos(misNaves));

        System.out.print("\nIngrese nombre a buscar (Lineal): ");
        String nombre = sc.next();
        int pos = busquedaLinealNombre(misNaves, nombre);
        System.out.println(pos != -1 ? "Encontrado: " + misNaves[pos] : "No encontrado");

        System.out.println("\nOrdenando por Puntos (Burbuja):");
        ordenarPorPuntosBurbuja(misNaves);
        mostrarNaves(misNaves);

        System.out.println("\nOrdenando por Nombre (Burbuja):");
        ordenarPorNombreBurbuja(misNaves);
        mostrarNaves(misNaves);

        System.out.print("\nIngrese nombre a buscar (Binaria): ");
        nombre = sc.next();
        pos = busquedaBinariaNombre(misNaves, nombre);
        System.out.println(pos != -1 ? "Encontrado: " + misNaves[pos] : "No encontrado");

        System.out.println("\nOrdenando por Puntos (Seleccion):");
        ordenarPorPuntosSeleccion(misNaves);
        mostrarNaves(misNaves);

        System.out.println("\nOrdenando por Nombre (Seleccion):");
        ordenarPorNombreSeleccion(misNaves);
        mostrarNaves(misNaves);

        System.out.println("\nOrdenando por Puntos de mayor a menor (Insercion):");
        ordenarPorPuntosInsercion(misNaves);
        mostrarNaves(misNaves);

        System.out.println("\nOrdenando por Nombre de Z a A (Insercion):");
        ordenarPorNombreInsercion(misNaves);
        mostrarNaves(misNaves);
    }

    public static void mostrarNaves(Nave[] flota) {
        for (Nave n : flota) {
            if (n != null) System.out.println(n);
        }
    }

    public static void mostrarPorNombre(Nave[] flota) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Ingrese nombre a buscar: ");
        String nombre = sc.next();
        for (Nave n : flota) {
            if (n != null && n.getNombre().equals(nombre)) {
                System.out.println(n);
            }
        }
    }

    public static void mostrarPorPuntos(Nave[] flota) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Ingrese puntos máximos: ");
        int puntos = sc.nextInt();
        for (Nave n : flota) {
            if (n != null && n.getPuntos() <= puntos) {
                System.out.println(n);
            }
        }
    }

    public static Nave mostrarMayorPuntos(Nave[] flota) {
        if (flota.length == 0 || flota[0] == null) return null;
        Nave mayor = flota[0];
        for (int i = 1; i < flota.length; i++) {
            if (flota[i] != null && flota[i].getPuntos() > mayor.getPuntos()) {
                mayor = flota[i];
            }
        }
        return mayor;
    }

    public static int busquedaLinealNombre(Nave[] flota, String s) {
        for (int i = 0; i < flota.length; i++) {
            if (flota[i] != null && flota[i].getNombre().equals(s)) return i;
        }
        return -1;
    }

    public static void ordenarPorPuntosBurbuja(Nave[] flota) {
        for (int i = 0; i < flota.length - 1; i++) {
            for (int j = 0; j < flota.length - 1 - i; j++) {
                if (flota[j].getPuntos() > flota[j + 1].getPuntos()) {
                    Nave temp = flota[j];
                    flota[j] = flota[j + 1];
                    flota[j + 1] = temp;
                }
            }
        }
    }

    public static void ordenarPorNombreBurbuja(Nave[] flota) {
        for (int i = 0; i < flota.length - 1; i++) {
            for (int j = 0; j < flota.length - 1 - i; j++) {
                if (flota[j].getNombre().compareTo(flota[j + 1].getNombre()) > 0) {
                    Nave temp = flota[j];
                    flota[j] = flota[j + 1];
                    flota[j + 1] = temp;
                }
            }
        }
    }

    public static int busquedaBinariaNombre(Nave[] flota, String s) {
        int baja = 0;
        int alta = flota.length - 1;
        while (baja <= alta) {
            int media = (alta + baja) / 2;
            int cmp = flota[media].getNombre().compareTo(s);
            if (cmp == 0) return media;
            else if (cmp > 0) alta = media - 1;
            else baja = media + 1;
        }
        return -1;
    }

    public static void ordenarPorPuntosSeleccion(Nave[] flota) {
        for (int i = 0; i < flota.length - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < flota.length; j++) {
                if (flota[j].getPuntos() < flota[minIdx].getPuntos()) {
                    minIdx = j;
                }
            }
            Nave temp = flota[minIdx];
            flota[minIdx] = flota[i];
            flota[i] = temp;
        }
    }

    public static void ordenarPorNombreSeleccion(Nave[] flota) {
        for (int i = 0; i < flota.length - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < flota.length; j++) {
                if (flota[j].getNombre().compareTo(flota[minIdx].getNombre()) < 0) {
                    minIdx = j;
                }
            }
            Nave temp = flota[minIdx];
            flota[minIdx] = flota[i];
            flota[i] = temp;
        }
    }

    // Orden de mayor a menor
    public static void ordenarPorPuntosInsercion(Nave[] flota) {
        for (int i = 1; i < flota.length; i++) {
            Nave actual = flota[i];
            int j = i - 1;
            while (j >= 0 && flota[j].getPuntos() < actual.getPuntos()) {
                flota[j + 1] = flota[j];
                j--;
            }
            flota[j + 1] = actual;
        }
    }

    // Orden de Z a A
    public static void ordenarPorNombreInsercion(Nave[] flota) {
        for (int i = 1; i < flota.length; i++) {
            Nave actual = flota[i];
            int j = i - 1;
            while (j >= 0 && flota[j].getNombre().compareTo(actual.getNombre()) < 0) {
                flota[j + 1] = flota[j];
                j--;
            }
            flota[j + 1] = actual;
        }
    }
}