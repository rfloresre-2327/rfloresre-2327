package CLASES;
public class Soldado {
    private String nombre,columna;
    private int vida, fila;
    public Soldado(){}
    public void setNombre(String name){
        nombre = name;
    }
    public void setVida(int nivel){
        vida = nivel;
    }
    public void setFila(int m){
        fila = m;
    }
    public void setColumna(String m){
        columna=m;
    }
    public String getNombre(){
        return nombre;
    }
    public int getVida(){
        return vida;
    }
    public int getFila(){
        return fila;
    }
    public String getColumna(){
        return columna;
    }
}
