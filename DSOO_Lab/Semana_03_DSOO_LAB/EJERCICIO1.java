import CLASES.Nave;
import java.util.*;
public class EJERCICIO1 {
    public static void main(String [] args){
        Nave [] misNaves = new Nave[3];
        Scanner sc = new Scanner(System.in);
        String nomb, col;
        int fil, punt;
        boolean est;
        for (int i = 0; i < misNaves.length; i++) {
            System.out.println("Nave " + (i+1));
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
            misNaves[i] = new Nave(); //Se crea un objeto Nave y se asigna su referencia a misNaves
            misNaves[i].setNombre(nomb);
            misNaves[i].setFila(fil);
            misNaves[i].setColumna(col);
            misNaves[i].setEstado(est);
            misNaves[i].setPuntos(punt);
        }
        System.out.println("\nNaves creadas:");
        mostrarNaves(misNaves);
        //mostrarPorNombre(misNaves);
        //mostrarPorPuntos(misNaves);
        //System.out.println("\nNave con mayor número de puntos: " + mostrarMayorPuntos(misNaves));
        ordenarPorPuntosBurbuja(misNaves);

        mostrarNaves(misNaves);
        //leer un nombre
        System.out.print("Ingrese el nombre que desea buscar: ");
        String nombre = sc.next();
        //mostrar los datos de la nave con dicho nombre, mensaje de “no encontrado” en caso contrario
        int pos=busquedaLinealNombre(misNaves,nombre);
        ordenarPorPuntosBurbuja(misNaves);
        mostrarNaves(misNaves);
        ordenarPorNombreBurbuja(misNaves);
        mostrarNaves(misNaves);
        //mostrar los datos de la nave con dicho nombre, mensaje de “no encontrado” en caso contrario
        pos=busquedaBinariaNombre(misNaves,nombre);
        ordenarPorPuntosSeleccion(misNaves);
        mostrarNaves(misNaves);
        ordenarPorNombreSeleccion(misNaves);
        mostrarNaves(misNaves);
        ordenarPorPuntosInsercion(misNaves);
        mostrarNaves(misNaves);
        ordenarPorNombreInsercion(misNaves);
        mostrarNaves(misNaves);
    }
    //Método para mostrar todas las naves
    public static void mostrarNaves(Nave [] flota){
        System.out.println("Numero : Nombre : Fila : Columna : Estado : Puntos");
        for (int i=0;i<flota.length;i++){
            System.out.println((i+1)+" : "+flota[i].getNombre()+" : "+flota[i].getFila()+" : "+flota[i].getColumna()+" : "+flota[i].getEstado()+" : "+flota[i].getPuntos());
        }
        System.out.println();
    }
    //Método para mostrar todas las naves de un nombre que se pide por teclado
    public static void mostrarPorNombre(Nave [] flota){
        Scanner leer = new Scanner(System.in);
        System.out.print("Ingrese el nombre que desea buscar: ");
        String nombre = leer.next();
        System.out.println();
        System.out.println("Numero : Nombre : Fila : Columna : Estado : Puntos");
        for (int i=0;i<flota.length;i++){
            if (flota[i].getNombre().equals(nombre))
                System.out.println((i+1)+" : "+flota[i].getNombre()+" : "+flota[i].getFila()+" : "+flota[i].getColumna()+" : "+flota[i].getEstado()+" : "+flota[i].getPuntos());
        }
        System.out.println();
    }
    //Método para mostrar todas las naves con un número de puntos inferior o igual
    //al número de puntos que se pide por teclado
    public static void mostrarPorPuntos(Nave [] flota){
        Scanner leer = new Scanner(System.in);
        System.out.print("Ingrese el numero de puntos que desea buscar: ");
        int puntos = leer.nextInt();
        System.out.println();
        System.out.println("Numero : Nombre : Fila : Columna : Estado : Puntos");
        for (int i=0;i<flota.length;i++){
            if (flota[i].getPuntos()<=puntos)
                System.out.println((i+1)+" : "+flota[i].getNombre()+" : "+flota[i].getFila()+" : "+flota[i].getColumna()+" : "+flota[i].getEstado()+" : "+flota[i].getPuntos());
        }
        System.out.println();
    }
    //Método que devuelve la Nave con mayor número de Puntos
    public static Nave mostrarMayorPuntos(Nave [] flota){
        System.out.println();
        int mayor = flota[0].getPuntos(),pos=0;
        for (int i=0;i<flota.length;i++){
            if (flota[i].getPuntos()>mayor){
                pos = i;
                mayor = flota[i].getPuntos();
            }
        }
        return flota[pos];
    }
    //Crear un método que devuelva un nuevo arreglo de objetos con todos los objetos previamente ingresados
    //pero aleatoriamente desordenados
    public static Nave[] aleatorizarNaves(Nave[] flota){
        int[] posiciones = new int[flota.length];
        Nave[] aleatorizado = new Nave[flota.length];
        Random rand = new Random();
        int pos;
        for (int i=0;i<flota.length;i++){
            aleatorizado[i] = new Nave();
            do{
            pos = rand.nextInt(0,posiciones.length);
            } while (dentro(posiciones, pos));
            posiciones[i] = pos;
            aleatorizado[i].setNombre(flota[pos].getNombre());
            aleatorizado[i].setFila(flota[pos].getFila());
            aleatorizado[i].setColumna(flota[pos].getColumna());
            aleatorizado[i].setEstado(flota[pos].getEstado());
            aleatorizado[i].setPuntos(flota[pos].getPuntos());
        }

        return aleatorizado;
    }
    public static boolean dentro(int[] posiciones, int pos){
        for (int i=0;i<posiciones.length;i++){
            if (pos == posiciones[i])
                return true;
        }
        return false;
    }
    //Método para buscar la primera nave con un nombre que se pidió por teclado
    public static int busquedaLinealNombre(Nave[] flota, String s){
        for (int i=0;i<flota.length;i++){
            if (s.equals(flota[i].getNombre()))
                return i;
        }
        System.out.print("No encontrado");
        return -1;
    }
    //Método que ordena por número de puntos de menor a mayor
    public static void ordenarPorPuntosBurbuja(Nave[] flota){
        Nave copia = new Nave();
        for (int j=0;j<flota.length;j++){
            for (int i = 1; i < flota.length; i++) {
                if (flota[i].getPuntos()<flota[i-1].getPuntos()){
                    copia.setNombre(flota[i-1].getNombre());
                    copia.setFila(flota[i-1].getFila());
                    copia.setColumna(flota[i-1].getColumna());
                    copia.setEstado(flota[i-1].getEstado());
                    copia.setPuntos(flota[i-1].getPuntos());
                
                    flota[i-1].setNombre(flota[i].getNombre());
                    flota[i-1].setFila(flota[i].getFila());
                    flota[i-1].setColumna(flota[i].getColumna());
                    flota[i-1].setEstado(flota[i].getEstado());
                    flota[i-1].setPuntos(flota[i].getPuntos());

                    flota[i].setNombre(copia.getNombre());
                    flota[i].setFila(copia.getFila());
                    flota[i].setColumna(copia.getColumna());
                    flota[i].setEstado(copia.getEstado());
                    flota[i].setPuntos(copia.getPuntos());
                }
            }
        }
    }
    //Método que ordena por nombre de A a Z
    public static void ordenarPorNombreBurbuja(Nave[] flota){
        int compara;
        Nave copia = new Nave();
        for (int j=0;j<flota.length;j++){
            for (int i = 1; i < flota.length; i++) {
                compara = flota[i].getNombre().compareTo(flota[i-1].getNombre());
                if (compara<0){
                    copia.setNombre(flota[i-1].getNombre());
                    copia.setFila(flota[i-1].getFila());
                    copia.setColumna(flota[i-1].getColumna());
                    copia.setEstado(flota[i-1].getEstado());
                    copia.setPuntos(flota[i-1].getPuntos());
                
                    flota[i-1].setNombre(flota[i].getNombre());
                    flota[i-1].setFila(flota[i].getFila());
                    flota[i-1].setColumna(flota[i].getColumna());
                    flota[i-1].setEstado(flota[i].getEstado());
                    flota[i-1].setPuntos(flota[i].getPuntos());

                    flota[i].setNombre(copia.getNombre());
                    flota[i].setFila(copia.getFila());
                    flota[i].setColumna(copia.getColumna());
                    flota[i].setEstado(copia.getEstado());
                    flota[i].setPuntos(copia.getPuntos());
                }

            }
        }
    }
    //Método para buscar la primera nave con un nombre que se pidió por teclado
    public static int busquedaBinariaNombre(Nave[] flota, String s){
        ordenarPorNombreBurbuja(flota);
        int compara,m,baja=0,alta=flota.length-1;
        while (baja<=alta){
            m = (alta+baja)/2;
            compara = s.compareTo(flota[m].getNombre());
            if (compara==0)
                return m;
            else if (compara>0)
                baja = m+1;
            else
                alta = m-1;
        }
        System.out.print("No encontrado");
        return -1;
    }
    //Método que ordena por número de puntos de menor a mayor
    public static void ordenarPorPuntosSeleccion(Nave[] flota){
        Nave copia = new Nave();
        int c,min,pos=0;
        for (int i=0;i<flota.length;i++){
            c = i+1;
            min = flota[i].getPuntos();
            for (int j=c;j<flota.length;j++){
                if (flota[j].getPuntos()<min){
                    pos = j;
                    min = flota[j].getPuntos();
                }
            }
            if (min!=flota[i].getPuntos()){
                copia.setNombre(flota[i].getNombre());
                copia.setFila(flota[i].getFila());
                copia.setColumna(flota[i].getColumna());
                copia.setEstado(flota[i].getEstado());
                copia.setPuntos(flota[i].getPuntos()); 

                flota[i].setNombre(flota[pos].getNombre());
                flota[i].setFila(flota[pos].getFila());
                flota[i].setColumna(flota[pos].getColumna());
                flota[i].setEstado(flota[pos].getEstado());
                flota[i].setPuntos(flota[pos].getPuntos());

                flota[pos].setNombre(copia.getNombre());
                flota[pos].setFila(copia.getFila());
                flota[pos].setColumna(copia.getColumna());
                flota[pos].setEstado(copia.getEstado());
                flota[pos].setPuntos(copia.getPuntos());
            }
        }

    }
    //Método que ordena por nombre de A a Z
    public static void ordenarPorNombreSeleccion(Nave[] flota){
        Nave copia = new Nave();
        int pos;
        String base;
        for (int i=0;i<flota.length-1;i++){
            pos = i;            
            base = flota[i].getNombre();
            for (int j=i;j<flota.length;j++){
                if (base.compareTo(flota[j].getNombre())>0){
                    pos = j;
                    base = flota[j].getNombre();
                }
            }
            copia.setNombre(flota[i].getNombre());
            copia.setFila(flota[i].getFila());
            copia.setColumna(flota[i].getColumna());
            copia.setEstado(flota[i].getEstado());
            copia.setPuntos(flota[i].getPuntos()); 

            flota[i].setNombre(flota[pos].getNombre());
            flota[i].setFila(flota[pos].getFila());
            flota[i].setColumna(flota[pos].getColumna());
            flota[i].setEstado(flota[pos].getEstado());
            flota[i].setPuntos(flota[pos].getPuntos());

            flota[pos].setNombre(copia.getNombre());
            flota[pos].setFila(copia.getFila());
            flota[pos].setColumna(copia.getColumna());
            flota[pos].setEstado(copia.getEstado());
            flota[pos].setPuntos(copia.getPuntos());
        }
    }
    //Método que muestra las naves ordenadas por número de puntos de mayor a menor
    public static void ordenarPorPuntosInsercion(Nave[] flota){
        Nave copia = new Nave();
        int pos=0,c=0,max;
        while(c<flota.length){
            max = flota[c].getPuntos();
            for (int i=c;i<flota.length;i++){
                if (flota[i].getPuntos()>max){
                    pos = i;
                    max = flota[i].getPuntos();
                }
            }
            copia.setNombre(flota[pos].getNombre());
            copia.setColumna(flota[pos].getColumna());
            copia.setFila(flota[pos].getFila());
            copia.setEstado(flota[pos].getEstado());
            copia.setPuntos(flota[pos].getPuntos());
            for (int i = pos-1; i >=c ; i--) {
                flota[i+1].setNombre(flota[i].getNombre());
                flota[i+1].setColumna(flota[i].getColumna());
                flota[i+1].setFila(flota[i].getFila());
                flota[i+1].setEstado(flota[i].getEstado());
                flota[i+1].setPuntos(flota[i].getPuntos());
                }
            flota[c].setNombre(copia.getNombre());
            flota[c].setFila(copia.getFila());
            flota[c].setColumna(copia.getColumna());
            flota[c].setEstado(copia.getEstado());
            flota[c].setPuntos(copia.getPuntos());
            c++;
            }
    }

    //Método que muestra las naves ordenadas por nombre de Z a A
    public static void ordenarPorNombreInsercion(Nave[] flota){
        Nave copia = new Nave();
        int pos=0,c=0,compara;
        String antes;
        while(c<flota.length){
            antes = flota[c].getNombre();
            for (int i=c;i<flota.length;i++){
                compara = antes.compareTo(flota[i].getNombre());
                if (compara<0){
                    pos = i;
                    antes = flota[i].getNombre();
                }
            }
            copia.setNombre(flota[pos].getNombre());
            copia.setColumna(flota[pos].getColumna());
            copia.setFila(flota[pos].getFila());
            copia.setEstado(flota[pos].getEstado());
            copia.setPuntos(flota[pos].getPuntos());
            for (int i = pos-1; i >=c ; i--) {
                flota[i+1].setNombre(flota[i].getNombre());
                flota[i+1].setColumna(flota[i].getColumna());
                flota[i+1].setFila(flota[i].getFila());
                flota[i+1].setEstado(flota[i].getEstado());
                flota[i+1].setPuntos(flota[i].getPuntos());
                }
            flota[c].setNombre(copia.getNombre());
            flota[c].setFila(copia.getFila());
            flota[c].setColumna(copia.getColumna());
            flota[c].setEstado(copia.getEstado());
            flota[c].setPuntos(copia.getPuntos());
            c++;
            }
    }
}